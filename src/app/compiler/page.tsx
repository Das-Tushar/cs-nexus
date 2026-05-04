"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CodeCompiler } from "@/components/CodeCompiler";

const TIPS = [
  { lang: "C",      tip: "Use printf() to print, scanf() to read input." },
  { lang: "C",      tip: "Press Ctrl+Enter to run your code instantly." },
  { lang: "C",      tip: "Enable STDIN to pass input to your C program." },
  { lang: "SQL",    tip: "SQL runs in-browser via SQLite — no server needed!" },
  { lang: "SQL",    tip: "Each run gets a fresh database — re-run CREATE TABLE each time." },
  { lang: "SQL",    tip: "Try JOINs, aggregate functions, and subqueries!" },
  { lang: "Python", tip: "Python runs fully in-browser via Pyodide (WebAssembly)." },
  { lang: "Python", tip: "First run loads the Python runtime (~5s). Subsequent runs are instant." },
  { lang: "Python", tip: "Enable STDIN to simulate input() calls in your Python code." },
];

const LANG_STYLE: Record<string, { border: string; bg: string; badge: string; text: string }> = {
  C:      { border: "border-[#1f6feb]/30", bg: "bg-[#1f6feb]/5",  badge: "bg-[#1f6feb]/20 text-[#58a6ff]",  text: "text-[#58a6ff]" },
  SQL:    { border: "border-[#238636]/30", bg: "bg-[#238636]/5",  badge: "bg-[#238636]/20 text-[#3fb950]",  text: "text-[#3fb950]" },
  Python: { border: "border-[#9e6a03]/30", bg: "bg-[#9e6a03]/5", badge: "bg-[#9e6a03]/20 text-[#f0c040]",  text: "text-[#f0c040]" },
};

export default function CompilerPage() {
  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9]" style={{ fontFamily: "var(--font-geist-sans, sans-serif)" }}>
      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 border-b border-[#30363d] bg-[#161b22]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-base">
              N
            </div>
            <span className="font-bold text-base text-[#c9d1d9] group-hover:text-white transition-colors">
              CS NEXUS
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link
              href="/"
              className="px-3 py-1.5 text-sm text-[#8b949e] hover:text-[#c9d1d9] hover:bg-[#21262d] rounded-md transition-all"
            >
              Home
            </Link>
            <Link
              href="/compiler"
              className="px-3 py-1.5 text-sm font-semibold text-white bg-[#21262d] rounded-md border border-[#30363d]"
            >
              🖥 Compiler
            </Link>
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative py-14 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-blue-600/10 rounded-full blur-[100px]" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[150px] bg-yellow-500/8 rounded-full blur-[60px]" />
        </div>

        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#1f6feb]/20 text-[#58a6ff] border border-[#1f6feb]/40 mb-4">
              Interactive Code Playground
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
              Write, Run &amp; Learn
            </h1>
            <p className="text-[#8b949e] text-lg max-w-2xl mx-auto">
              Built-in compilers for{" "}
              <span className="text-[#58a6ff] font-semibold">C</span>,{" "}
              <span className="text-[#3fb950] font-semibold">SQL</span>, and{" "}
              <span className="text-[#f0c040] font-semibold">Python</span>. No installation. No setup. Just code.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Compiler ── */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="rounded-2xl overflow-hidden shadow-[0_0_80px_rgba(31,111,235,0.12)]"
        >
          <CodeCompiler />
        </motion.div>

        {/* ── Tips grid ── */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TIPS.map((t, i) => {
            const s = LANG_STYLE[t.lang];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 + i * 0.05 }}
                className={`rounded-xl border px-4 py-3 text-sm flex items-start gap-3 ${s.border} ${s.bg}`}
              >
                <span className={`mt-0.5 text-xs font-bold px-1.5 py-0.5 rounded ${s.badge}`}>
                  {t.lang}
                </span>
                <span className="text-[#8b949e]">{t.tip}</span>
              </motion.div>
            );
          })}
        </div>

        {/* ── Backend notice ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 p-4 rounded-xl border border-[#30363d] bg-[#161b22]/60 text-sm text-[#8b949e] space-y-1"
        >
          <p>
            <span className="font-semibold text-[#58a6ff]">⚡ C Compilation:</span>{" "}
            Powered by{" "}
            <a href="https://wandbox.org" target="_blank" rel="noopener noreferrer" className="text-[#58a6ff] hover:underline">
              Wandbox
            </a>{" "}
            (GCC — free &amp; no API key needed).
          </p>
          <p>
            <span className="font-semibold text-[#3fb950]">🗄 SQL:</span>{" "}
            Runs entirely in-browser via SQLite WebAssembly — completely free &amp; offline-capable.
          </p>
          <p>
            <span className="font-semibold text-[#f0c040]">🐍 Python:</span>{" "}
            Powered by{" "}
            <a href="https://pyodide.org" target="_blank" rel="noopener noreferrer" className="text-[#f0c040] hover:underline">
              Pyodide
            </a>{" "}
            — full CPython in WebAssembly. Runs 100% in your browser, no server required.
          </p>
        </motion.div>
      </section>
    </div>
  );
}
