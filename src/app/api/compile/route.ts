import { NextRequest, NextResponse } from "next/server";

// Wandbox — free, open GCC API, no auth required
// Docs: https://wandbox.org/api/
const WANDBOX_URL = "https://wandbox.org/api/compile.json";

export async function POST(req: NextRequest) {
  try {
    const { code, stdin } = await req.json();

    if (!code || typeof code !== "string") {
      return NextResponse.json({ error: "No code provided" }, { status: 400 });
    }

    // NOTE: do NOT include "compiler-option-raw" — Wandbox passes it directly
    // to the compiler but gcc-head treats unknown combined strings as errors.
    // The default GCC options from Wandbox are sufficient for student code.
    const payload: Record<string, string> = {
      compiler: "gcc-head",
      code,
    };

    if (stdin && typeof stdin === "string" && stdin.trim()) {
      payload.stdin = stdin;
    }

    const response = await fetch(WANDBOX_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "CS-NEXUS-Compiler/1.0",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(
        { error: `Compiler service error (${response.status}): ${text.slice(0, 300)}` },
        { status: 502 }
      );
    }

    const result = await response.json();

    // Wandbox response fields:
    //   status         — exit code (string)
    //   program_output — stdout
    //   program_error  — stderr / runtime errors
    //   compiler_output / compiler_error — build messages
    const programOutput: string = result.program_output ?? "";
    const programError: string  = result.program_error  ?? "";
    const compilerOutput: string = (result.compiler_output ?? "") || (result.compiler_error ?? "");
    const exitStatus: string    = result.status ?? "0";

    return NextResponse.json({
      output: programOutput,
      stderr: programError,
      compilerOutput,
      exitStatus,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

