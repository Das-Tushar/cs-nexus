"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

export type ComplexityLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

interface ComplexityContextType {
  level: ComplexityLevel;
  setLevel: (level: ComplexityLevel) => void;
}

const ComplexityContext = createContext<ComplexityContextType | undefined>(undefined);

export function ComplexityProvider({ children }: { children: ReactNode }) {
  const [level, setLevel] = useState<ComplexityLevel>("BEGINNER");

  return (
    <ComplexityContext.Provider value={{ level, setLevel }}>
      {children}
    </ComplexityContext.Provider>
  );
}

export function useComplexity() {
  const context = useContext(ComplexityContext);
  if (!context) {
    throw new Error("useComplexity must be used within a ComplexityProvider");
  }
  return context;
}
