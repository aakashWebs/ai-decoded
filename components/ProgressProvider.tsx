"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { terms } from "@/data/terms";

const STORAGE_KEY = "ai-decoded:revealed-quizzes";

interface ProgressContextValue {
  revealed: string[];
  total: number;
  markRevealed: (slug: string) => void;
  resetProgress: () => void;
  isRevealed: (slug: string) => boolean;
}

const ProgressContext = createContext<ProgressContextValue>({
  revealed: [],
  total: terms.length,
  markRevealed: () => {},
  resetProgress: () => {},
  isRevealed: () => false,
});

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [revealed, setRevealed] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRevealed(parsed.filter((s): s is string => typeof s === "string"));
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(revealed));
    } catch {
      // Ignore storage errors
    }
  }, [revealed, hydrated]);

  const markRevealed = useCallback((slug: string) => {
    setRevealed((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
  }, []);

  const resetProgress = useCallback(() => {
    setRevealed([]);
  }, []);

  const isRevealed = useCallback((slug: string) => revealed.includes(slug), [revealed]);

  return (
    <ProgressContext.Provider
      value={{
        revealed,
        total: terms.length,
        markRevealed,
        resetProgress,
        isRevealed,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useQuizProgress() {
  return useContext(ProgressContext);
}
