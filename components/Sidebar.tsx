"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle2, ChevronDown, HelpCircle, Network, RotateCcw, Sparkles } from "lucide-react";
import { categories } from "@/data/categories";
import { getTermsByCategory } from "@/data/terms";
import { useQuizProgress } from "./ProgressProvider";

const COLLAPSED_KEY = "ai-decoded:collapsed-categories";

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const { revealed, total, isRevealed, resetProgress } = useQuizProgress();
  const pct = total > 0 ? Math.round((revealed.length / total) * 100) : 0;
  const [collapsed, setCollapsed] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COLLAPSED_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCollapsed(parsed.filter((s): s is string => typeof s === "string"));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const activeCatSlug = categories.find(
    (c) =>
      pathname === `/${c.slug}` ||
      getTermsByCategory(c.slug).some((t) => pathname === `/terms/${t.slug}`)
  )?.slug;

  useEffect(() => {
    if (!activeCatSlug) return;
    setCollapsed((prev) => {
      if (!prev.includes(activeCatSlug)) return prev;
      const next = prev.filter((s) => s !== activeCatSlug);
      try {
        window.localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, [activeCatSlug]);

  const toggleCategory = (slug: string) => {
    setCollapsed((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      try {
        window.localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <nav aria-label="Terms navigation" className="flex h-full flex-col gap-6 px-3 py-5">
      <div className="rounded-lg border border-line bg-surface-card p-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-ink">Quiz Progress</span>
          <span className="font-mono text-ink-muted">
            {revealed.length}/{total}
          </span>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted"
          role="progressbar"
          aria-valuenow={revealed.length}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-label="Quizzes revealed"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-400"
            style={{ width: `${pct}%` }}
          />
        </div>
        {revealed.length > 0 && (
          <button
            type="button"
            onClick={resetProgress}
            className="mt-2 inline-flex items-center gap-1 text-[11px] text-ink-subtle transition-colors hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset progress
          </button>
        )}
      </div>

      <div className="space-y-2">
        <Link
          href="/stack"
          onClick={onNavigate}
          aria-current={pathname === "/stack" ? "page" : undefined}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
            pathname === "/stack"
              ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
              : "border-line bg-surface-card text-ink hover:border-line-strong hover:bg-surface-muted"
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Build My AI Stack</span>
        </Link>
        <Link
          href="/map"
          onClick={onNavigate}
          aria-current={pathname === "/map" ? "page" : undefined}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
            pathname === "/map"
              ? "border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
              : "border-line bg-surface-card text-ink hover:border-line-strong hover:bg-surface-muted"
          }`}
        >
          <Network className="h-4 w-4 shrink-0 text-purple-600 dark:text-purple-400" aria-hidden="true" />
          <span>Concept Map</span>
        </Link>
        <Link
          href="/quizzes"
          onClick={onNavigate}
          aria-current={pathname === "/quizzes" ? "page" : undefined}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
            pathname === "/quizzes"
              ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "border-line bg-surface-card text-ink hover:border-line-strong hover:bg-surface-muted"
          }`}
        >
          <HelpCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>All Quizzes</span>
        </Link>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => {
          const catTerms = getTermsByCategory(cat.slug);
          const isCatActive = pathname === `/${cat.slug}`;
          const isOpen = !collapsed.includes(cat.slug);

          return (
            <div key={cat.slug}>
              <div className="mb-1 flex items-center justify-between gap-1">
                <Link
                  href={`/${cat.slug}`}
                  onClick={onNavigate}
                  className={`flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    isCatActive
                      ? "bg-surface-muted text-ink"
                      : "text-ink-subtle hover:text-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full ${cat.accentDot}`}
                  />
                  <span className="truncate">{cat.shortName}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.slug)}
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? "Collapse" : "Expand"} ${cat.name}`}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <span className="font-mono text-[11px]">{catTerms.length}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isOpen ? "rotate-0" : "-rotate-90"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
              {isOpen && (
                <ul className="space-y-0.5">
                  {catTerms.map((term) => {
                    const active = pathname === `/terms/${term.slug}`;
                    const done = isRevealed(term.slug);
                    return (
                      <li key={term.slug}>
                        <Link
                          href={`/terms/${term.slug}`}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                            active
                              ? "bg-blue-50 font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                              : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                          }`}
                        >
                          <span className="truncate">{term.name}</span>
                          {done && (
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                              aria-label="Quiz revealed"
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
