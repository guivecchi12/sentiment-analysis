"use client";

import { useState, useCallback } from "react";
import type { AnalysisEntry } from "@/lib/types";

export function useAnalysisHistory() {
  const [history, setHistory] = useState<AnalysisEntry[]>([]);

  const addEntry = useCallback(
    (entry: Omit<AnalysisEntry, "id" | "timestamp">) => {
      setHistory((prev) => [
        {
          ...entry,
          id: crypto.randomUUID(),
          timestamp: new Date(),
        },
        ...prev,
      ]);
    },
    []
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return { history, addEntry, clearHistory };
}
