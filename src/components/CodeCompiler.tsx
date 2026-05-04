"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
type Language = "c" | "sql" | "python";
type OutputLine = { type: "success" | "error" | "info" | "table"; content: string; rows?: string[][] };

// ─────────────────────────────────────────────
// Default snippets
// ─────────────────────────────────────────────
const DEFAULT_C = `#include <stdio.h>

int main() {
    printf("Hello, CS NEXUS!\\n");
    
    // Fibonacci sequence
    int a = 0, b = 1, n = 10;
    printf("Fibonacci: ");
    for (int i = 0; i < n; i++) {
        printf("%d ", a);
        int tmp = a + b;
        a = b;
        b = tmp;
    }
    printf("\\n");
    return 0;
}`;

const DEFAULT_SQL = `-- Create a students table
CREATE TABLE students (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    grade REAL,
    subject TEXT
);

-- Insert sample data
INSERT INTO students VALUES (1, 'Alice', 9.2, 'DBMS');
INSERT INTO students VALUES (2, 'Bob', 8.1, 'C Programming');
INSERT INTO students VALUES (3, 'Carol', 9.7, 'DBMS');
INSERT INTO students VALUES (4, 'Dave', 7.5, 'C Programming');

-- Query: top students
SELECT name, grade, subject
FROM students
WHERE grade > 8.0
ORDER BY grade DESC;`;

const DEFAULT_PYTHON = `# Python running in your browser via Pyodide (WebAssembly)
print("Hello, CS NEXUS!")

# Fibonacci sequence
def fibonacci(n):
    a, b = 0, 1
    result = []
    for _ in range(n):
        result.append(a)
        a, b = b, a + b
    return result

print("Fibonacci:", fibonacci(10))

# List comprehension
squares = [x**2 for x in range(1, 6)]
print("Squares:", squares)

# Dictionary example
student = {"name": "Alice", "grade": 9.2, "subject": "Python"}
for key, value in student.items():
    print(f"  {key}: {value}")`;

// ─────────────────────────────────────────────
// SQL runner (browser-side via sql.js CDN)
// ─────────────────────────────────────────────
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initSqlJs: (config: { locateFile: (file: string) => string }) => Promise<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    SQL: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    loadPyodide: (config?: { indexURL?: string }) => Promise<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pyodideInstance: any;
  }
}

async function runSQL(sql: string): Promise<OutputLine[]> {
  if (!window.SQL) {
    if (!window.initSqlJs) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load sql.js"));
        document.head.appendChild(script);
      });
    }
    window.SQL = await window.initSqlJs({
      locateFile: (file: string) =>
        `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`,
    });
  }

  const db = new window.SQL.Database();
  const lines: OutputLine[] = [];

  const statements = sql
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    try {
      const results = db.exec(stmt);
      if (results.length === 0) {
        const keyword = stmt.trim().split(/\s+/)[0].toUpperCase();
        lines.push({ type: "success", content: `✓ ${keyword} executed successfully.` });
      } else {
        for (const res of results) {
          const headers = res.columns as string[];
          const rows = (res.values as unknown[][]).map((row) =>
            row.map((v) => (v === null ? "NULL" : String(v)))
          );
          lines.push({ type: "table", content: "", rows: [headers, ...rows] });
          lines.push({ type: "info", content: `${rows.length} row(s) returned.` });
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      lines.push({ type: "error", content: `✗ ${message}` });
    }
  }

  db.close();
  return lines;
}

// ─────────────────────────────────────────────
// Python runner (browser-side via Pyodide WASM)
// ─────────────────────────────────────────────
async function runPython(code: string, stdin: string): Promise<OutputLine[]> {
  const lines: OutputLine[] = [];

  try {
    // Load Pyodide if not already loaded
    if (!window.pyodideInstance) {
      if (!window.loadPyodide) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load Pyodide"));
          document.head.appendChild(script);
        });
      }
      lines.push({ type: "info", content: "⏳ Loading Python runtime (first run takes ~5s)…" });
      window.pyodideInstance = await window.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/",
      });
    }

    const pyodide = window.pyodideInstance;

    // Capture stdout/stderr
    const captured: string[] = [];
    pyodide.globals.set("_captured_output", captured);

    // Set up stdin simulation if provided
    const stdinLines = stdin.trim() ? stdin.split("\n") : [];
    const stdinSetup = stdinLines.length > 0
      ? `
import sys
import io
_stdin_data = ${JSON.stringify(stdin)}
sys.stdin = io.StringIO(_stdin_data)
`
      : "";

    // Redirect stdout/stderr to capture
    const setupCode = `
import sys
import io

${stdinSetup}

class _CaptureIO(io.StringIO):
    def write(self, s):
        _captured_output.append(('stdout', s))
        return len(s)

class _CaptureErrIO(io.StringIO):
    def write(self, s):
        _captured_output.append(('stderr', s))
        return len(s)

sys.stdout = _CaptureIO()
sys.stderr = _CaptureErrIO()
`;

    await pyodide.runPythonAsync(setupCode);
    
    let hasError = false;
    try {
      await pyodide.runPythonAsync(code);
    } catch (err: unknown) {
      hasError = true;
      const msg = err instanceof Error ? err.message : String(err);
      captured.push(["stderr", msg] as unknown as string);
    }

    // Restore stdio
    await pyodide.runPythonAsync(`
import sys, io
sys.stdout = sys.__stdout__
sys.stderr = sys.__stderr__
sys.stdin = sys.__stdin__
`);

    // Process captured output
    const capturedList = captured as unknown as Array<[string, string]>;
    
    if (capturedList.length === 0 && !hasError) {
      lines.push({ type: "info", content: "(Program exited with no output)" });
    } else {
      for (const [stream, text] of capturedList) {
        if (!text || text === "\n") continue;
        const outputLines = text.split("\n").filter((l) => l !== "");
        for (const l of outputLines) {
          lines.push({
            type: stream === "stderr" ? "error" : "success",
            content: stream === "stderr" ? `✗ ${l}` : l,
          });
        }
      }
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    lines.push({ type: "error", content: `✗ Runtime error: ${msg}` });
  }

  return lines;
}

// ─────────────────────────────────────────────
// C runner (via /api/compile → Wandbox GCC)
// ─────────────────────────────────────────────
async function runC(code: string, stdin: string): Promise<OutputLine[]> {
  const lines: OutputLine[] = [];

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000); // 20s timeout

    const res = await fetch("/api/compile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, stdin }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      lines.push({
        type: "error",
        content: `✗ Compiler service error (${res.status}). ${
          res.status === 502
            ? "Wandbox may be temporarily unavailable — try again in a moment."
            : text.slice(0, 200)
        }`,
      });
      return lines;
    }

    const data = await res.json();

    if (data.error) {
      lines.push({ type: "error", content: `✗ ${data.error}` });
      return lines;
    }

    // Compiler warnings / errors
    if (data.compilerOutput?.trim()) {
      for (const line of data.compilerOutput.trim().split("\n")) {
        lines.push({
          type: line.toLowerCase().includes("error") ? "error" : "info",
          content: line,
        });
      }
    }

    // Program stdout
    if (data.output?.trim()) {
      for (const line of data.output.trim().split("\n")) {
        lines.push({ type: "success", content: line });
      }
    }

    // Program stderr / runtime errors
    if (data.stderr?.trim()) {
      for (const line of data.stderr.trim().split("\n")) {
        lines.push({ type: "error", content: line });
      }
    }

    if (!data.output?.trim() && !data.stderr?.trim() && !data.compilerOutput?.trim()) {
      lines.push({ type: "info", content: "(Program exited with no output)" });
    }

    if (data.exitStatus && data.exitStatus !== "0") {
      lines.push({ type: "error", content: `⚠ Exited with status ${data.exitStatus}` });
    }
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "AbortError") {
      lines.push({ type: "error", content: "✗ Request timed out (20s). Wandbox may be slow — please try again." });
    } else {
      const msg = err instanceof Error ? err.message : String(err);
      lines.push({ type: "error", content: `✗ ${msg}` });
    }
  }

  return lines;
}

// ─────────────────────────────────────────────
// Table renderer
// ─────────────────────────────────────────────
function ResultTable({ rows }: { rows: string[][] }) {
  const [header, ...body] = rows;
  return (
    <div className="overflow-x-auto my-2 rounded-lg border border-[#30363d]">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-[#161b22]">
            {header.map((h, i) => (
              <th key={i} className="px-4 py-2 text-left text-[#58a6ff] font-semibold border-b border-[#30363d] whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, ri) => (
            <tr key={ri} className={ri % 2 === 0 ? "bg-[#0d1117]" : "bg-[#161b22]"}>
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-2 text-[#c9d1d9] border-b border-[#30363d]/50 whitespace-nowrap">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─────────────────────────────────────────────
// Language config
// ─────────────────────────────────────────────
const LANG_CONFIG: Record<Language, { label: string; color: string; activeBg: string; runBg: string; runHover: string; accentText: string; accentBorder: string }> = {
  c:      { label: "C Language",    color: "#58a6ff", activeBg: "bg-[#1f6feb]",  runBg: "bg-[#1f6feb]",  runHover: "hover:bg-[#388bfd]", accentText: "text-[#58a6ff]",  accentBorder: "border-[#1f6feb]" },
  sql:    { label: "SQL (SQLite)",  color: "#3fb950", activeBg: "bg-[#238636]",  runBg: "bg-[#238636]",  runHover: "hover:bg-[#2ea043]", accentText: "text-[#3fb950]",  accentBorder: "border-[#238636]" },
  python: { label: "Python",        color: "#f0c040", activeBg: "bg-[#9e6a03]",  runBg: "bg-[#9e6a03]",  runHover: "hover:bg-[#c07b04]", accentText: "text-[#f0c040]",  accentBorder: "border-[#9e6a03]" },
};

const DEFAULT_CODE: Record<Language, string> = {
  c: DEFAULT_C,
  sql: DEFAULT_SQL,
  python: DEFAULT_PYTHON,
};

// ─────────────────────────────────────────────
// Main Compiler Component
// ─────────────────────────────────────────────
export function CodeCompiler({ defaultLang = "c" }: { defaultLang?: Language }) {
  const [lang, setLang] = useState<Language>(defaultLang);
  const [code, setCode] = useState(DEFAULT_CODE[defaultLang]);
  const [stdin, setStdin] = useState("");
  const [showStdin, setShowStdin] = useState(false);
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [lineCount, setLineCount] = useState(1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const cfg = LANG_CONFIG[lang];

  useEffect(() => {
    setLineCount(code.split("\n").length);
  }, [code]);

  const switchLang = (l: Language) => {
    setLang(l);
    setCode(DEFAULT_CODE[l]);
    setOutput([]);
    setShowStdin(false);
  };

  const handleRun = useCallback(async () => {
    setIsRunning(true);
    setOutput([{ type: "info", content: `▶ Running ${lang.toUpperCase()} code…` }]);

    try {
      let lines: OutputLine[];
      if (lang === "sql") {
        lines = await runSQL(code);
      } else if (lang === "python") {
        lines = await runPython(code, stdin);
      } else {
        lines = await runC(code, stdin);
      }
      setOutput(lines);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setOutput([{ type: "error", content: `✗ ${msg}` }]);
    } finally {
      setIsRunning(false);
    }

    setTimeout(() => outputRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
  }, [lang, code, stdin]);

  // Ctrl+Enter to run
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleRun();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleRun]);

  // Tab key in textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = textareaRef.current!;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newCode = code.substring(0, start) + "  " + code.substring(end);
      setCode(newCode);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
    }
  };

  const clearOutput = () => setOutput([]);
  const resetCode = () => setCode(DEFAULT_CODE[lang]);
  const showStdinBtn = lang === "c" || lang === "python";

  return (
    <div className="flex flex-col h-full bg-[#0d1117] rounded-2xl overflow-hidden border border-[#30363d] shadow-2xl">
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#161b22] border-b border-[#30363d]">
        {/* Language tabs */}
        <div className="flex items-center gap-1 bg-[#0d1117] rounded-lg p-1">
          {(["c", "sql", "python"] as Language[]).map((l) => {
            const lc = LANG_CONFIG[l];
            return (
              <button
                key={l}
                onClick={() => switchLang(l)}
                className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all duration-200 ${
                  lang === l ? `${lc.activeBg} text-white shadow` : "text-[#8b949e] hover:text-[#c9d1d9]"
                }`}
              >
                {lc.label}
              </button>
            );
          })}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {showStdinBtn && (
            <button
              onClick={() => setShowStdin((v) => !v)}
              className={`px-3 py-1.5 text-xs rounded-md border transition-all ${
                showStdin
                  ? `${cfg.accentBorder} ${cfg.accentText} bg-opacity-10`
                  : "border-[#30363d] text-[#8b949e] hover:border-[#8b949e]"
              }`}
              title="Toggle stdin input"
            >
              STDIN
            </button>
          )}
          <button
            onClick={resetCode}
            className="px-3 py-1.5 text-xs rounded-md border border-[#30363d] text-[#8b949e] hover:border-[#8b949e] transition-all"
            title="Reset to default code"
          >
            Reset
          </button>
          <button
            onClick={handleRun}
            disabled={isRunning}
            className={`flex items-center gap-2 px-5 py-1.5 rounded-lg text-sm font-bold transition-all duration-200 ${cfg.runBg} ${cfg.runHover} text-white disabled:opacity-50`}
          >
            {isRunning ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Running…
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Run <span className="opacity-60 text-xs font-normal">Ctrl+↵</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── STDIN panel ── */}
      <AnimatePresence>
        {showStdin && showStdinBtn && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-[#30363d]"
          >
            <div className="px-4 py-2 bg-[#161b22]">
              <label className="text-xs text-[#8b949e] font-semibold mb-1 block">Standard Input (stdin)</label>
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Enter program input here…"
                rows={2}
                className="w-full bg-[#0d1117] text-[#c9d1d9] text-sm font-mono rounded-lg px-3 py-2 border border-[#30363d] focus:outline-none focus:border-[#1f6feb] resize-none"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Editor ── */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Line numbers */}
        <div
          className="select-none py-4 px-3 text-right text-xs font-mono text-[#484f58] bg-[#0d1117] border-r border-[#30363d] leading-6 overflow-hidden"
          style={{ minWidth: "3rem", userSelect: "none" }}
          aria-hidden
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i + 1}>{i + 1}</div>
          ))}
        </div>

        {/* Code textarea */}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          className="flex-1 bg-[#0d1117] text-[#c9d1d9] text-sm font-mono leading-6 py-4 px-4 focus:outline-none resize-none overflow-auto"
          style={{ minHeight: "260px" }}
          aria-label={`${lang.toUpperCase()} code editor`}
        />
      </div>

      {/* ── Output ── */}
      <div ref={outputRef} className="bg-[#0d1117] border-t border-[#30363d]">
        {/* Output header */}
        <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-[#30363d]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#8b949e] uppercase tracking-widest">Output</span>
            <span
              className={`text-xs font-bold px-1.5 py-0.5 rounded ${cfg.activeBg} text-white`}
            >
              {lang.toUpperCase()}
            </span>
          </div>
          {output.length > 0 && (
            <button onClick={clearOutput} className="text-xs text-[#8b949e] hover:text-[#c9d1d9] transition-colors">
              Clear
            </button>
          )}
        </div>

        {/* Output content */}
        <div className="p-4 font-mono text-sm min-h-[120px] max-h-60 overflow-y-auto space-y-1">
          <AnimatePresence mode="wait">
            {output.length === 0 ? (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[#484f58] italic"
              >
                Output will appear here. Press{" "}
                <kbd className="bg-[#161b22] border border-[#30363d] rounded px-1 text-[#8b949e] not-italic">
                  Ctrl+Enter
                </kbd>{" "}
                or click Run.
              </motion.p>
            ) : (
              <motion.div key="result" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                {output.map((line, i) =>
                  line.type === "table" && line.rows ? (
                    <ResultTable key={i} rows={line.rows} />
                  ) : (
                    <p
                      key={i}
                      className={
                        line.type === "error"
                          ? "text-[#f85149]"
                          : line.type === "info"
                          ? "text-[#8b949e]"
                          : "text-[#3fb950]"
                      }
                    >
                      {line.content}
                    </p>
                  )
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
