import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Code Compiler | CS NEXUS",
  description:
    "Write and run C programs and SQL queries directly in your browser. No setup needed — powered by CS NEXUS.",
};

export default function CompilerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
