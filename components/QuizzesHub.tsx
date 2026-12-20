"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  RotateCcw,
  Shuffle,
  XCircle,
} from "lucide-react";
import { categories, getCategoryBySlug, type CategorySlug } from "@/data/categories";
import { terms, type Term } from "@/data/terms";
import { useQuizProgress } from "./ProgressProvider";
import { InlineText } from "./InlineText";

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function QuizzesHub() {
  const { revealed, total, markRevealed, isRevealed } = useQuizProgress();
  const [activeCategory, setActiveCategory] = useState<CategorySlug | "all">("all");
  const [order, setOrder] = useState<string[]>(() => terms.map((t) => t.slug));
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [filterMode, setFilterMode] = useState<"all" | "pending">("all");

  const termMap = useMemo(() => {
    const map = new Map<string, Term>();
    for (const t of terms) map.set(t.slug, t);
    return map;
  }, []);

  const visibleTerms = useMemo(() => {
    return order
      .map((slug) => termMap.get(slug))
      .filter((t): t is Term => Boolean(t))
      .filter((t) => activeCategory === "all" || t.category === activeCategory)
      .filter((t) => filterMode === "all" || !isRevealed(t.slug));
  }, [order, termMap, activeCategory, filterMode, isRevealed]);

  const sessionStats = useMemo(() => {
    const answeredSlugs = Object.keys(checked).filter((k) => checked[k]);
    let correct = 0;
    for (const slug of answeredSlugs) {
      const t = termMap.get(slug);
      if (t && selections[slug] === t.quiz.answer) correct++;
    }
    const accuracy =
      answeredSlugs.length > 0
        ? Math.round((correct / answeredSlugs.length) * 100)
        : 0;
    return { answered: answeredSlugs.length, correct, accuracy };
  }, [checked, selections, termMap]);

  const handleSelect = (slug: string, option: string) => {
    if (checked[slug]) return;
    setSelections((prev) => ({ ...prev, [slug]: option }));
  };

  const handleCheck = (slug: string) => {
    setChecked((prev) => ({ ...prev, [slug]: true }));
    markRevealed(slug);
  };

  const handleRetryOne = (slug: string) => {
    setSelections((prev) => {
      const next = { ...prev };
      delete next[slug];
      return next;
    });
    setChecked((prev) => {
      const next = { ...prev };
      delete next[slug];
      return next;
    });
  };

  const handleShuffle = () => {
    setOrder((prev) => shuffleArray(prev));
  };

  const handleResetSession = () => {
    setSelections({});
    setChecked({});
    setOrder(terms.map((t) => t.slug));
    setActiveCategory("all");
    setFilterMode("all");
  };

  return (
    <div className="space-y-6">
      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-line bg-surface-card p-4 text-center">
          <p className="font-mono text-xl font-bold text-blue-600 dark:text-blue-400">
            {revealed.length}/{total}
          </p>
          <p className="text-xs text-ink-subtle">Total revealed</p>
        </div>
        <div className="rounded-xl border border-line bg-surface-card p-4 text-center">
          <p className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {sessionStats.correct}/{sessionStats.answered}
          </p>
          <p className="text-xs text-ink-subtle">Session score</p>
        </div>
        <div className="rounded-xl border border-line bg-surface-card p-4 text-center">
          <p className="font-mono text-xl font-bold text-ink">
            {sessionStats.answered > 0 ? `${sessionStats.accuracy}%` : "—"}
          </p>
          <p className="text-xs text-ink-subtle">Accuracy</p>
        </div>
      </div>

      {/* Filters & actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter quizzes by category">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              activeCategory === "all"
                ? "border-ink bg-ink text-surface"
                : "border-line bg-surface-card text-ink-muted hover:text-ink"
            }`}
          >
            All ({terms.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                activeCategory === cat.slug
                  ? "border-ink bg-ink text-surface"
                  : "border-line bg-surface-card text-ink-muted hover:text-ink"
              }`}
            >
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${cat.accentDot}`} />
              {cat.shortName}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode((m) => (m === "all" ? "pending" : "all"))}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              filterMode === "pending"
                ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                : "border-line bg-surface-card text-ink-muted hover:text-ink"
            }`}
          >
            {filterMode === "pending" ? "Showing unrevealed" : "Unrevealed only"}
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-card px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={handleResetSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-card px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Quiz cards */}
      {visibleTerms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong bg-surface-card p-10 text-center">
          <p className="text-sm font-medium text-ink">All quizzes in this view are revealed!</p>
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className="mt-3 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
          >
            Show all quizzes
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleTerms.map((term, idx) => {
            const cat = getCategoryBySlug(term.category);
            const selected = selections[term.slug];
            const isChecked = Boolean(checked[term.slug]);
            const wasRevealed = isRevealed(term.slug);

            return (
              <article
                key={term.slug}
                className="rounded-xl border border-line bg-surface-card p-5 shadow-sm sm:p-6"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-ink-subtle">
                      #{idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-ink">{term.name}</span>
                    {cat && (
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${cat.badgeClass}`}
                      >
                        {cat.shortName}
                      </span>
                    )}
                    {wasRevealed && !isChecked && (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                        aria-label="Previously revealed"
                      />
                    )}
                  </div>
                  <Link
                    href={`/terms/${term.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Read guide
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>

                <p className="mb-3 text-sm font-medium leading-relaxed text-ink">
                  <InlineText text={term.quiz.question} />
                </p>

                <div className="space-y-2" role="radiogroup" aria-label={`${term.name} quiz options`}>
                  {term.quiz.options.map((opt) => {
                    const isSelected = selected === opt;
                    const isCorrect = opt === term.quiz.answer;
                    let cls = "border-line bg-surface hover:border-line-strong text-ink";
                    if (isChecked && isCorrect) {
                      cls =
                        "border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/80 dark:bg-emerald-950/50 dark:text-emerald-100";
                    } else if (isChecked && isSelected && !isCorrect) {
                      cls =
                        "border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-500/80 dark:bg-rose-950/50 dark:text-rose-100";
                    } else if (isSelected) {
                      cls =
                        "border-blue-500 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-100";
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelect(term.slug, opt)}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-2 text-left text-sm transition-colors ${cls}`}
                      >
                        <span>
                          <InlineText text={opt} />
                        </span>
                        {isChecked && isCorrect && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                            aria-label="Correct answer"
                          />
                        )}
                        {isChecked && isSelected && !isCorrect && (
                          <XCircle
                            className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                            aria-label="Incorrect selection"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {!isChecked ? (
                    <button
                      type="button"
                      onClick={() => handleCheck(term.slug)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-medium text-surface transition-opacity hover:opacity-90"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {selected ? "Check answer" : "Show answer"}
                    </button>
                  ) : (
                    <div className="w-full space-y-2.5">
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm dark:border-emerald-900 dark:bg-emerald-950/30">
                        <p className="mb-1 font-semibold text-emerald-900 dark:text-emerald-200">
                          Answer: <InlineText text={term.quiz.answer} />
                        </p>
                        <p className="leading-relaxed text-emerald-900/90 dark:text-emerald-100/90">
                          <InlineText text={term.quiz.explanation} />
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRetryOne(term.slug)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted hover:text-ink"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Retry
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
