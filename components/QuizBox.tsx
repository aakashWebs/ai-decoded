"use client";

import React, { useRef, useState } from "react";
import { CheckCircle2, Eye, HelpCircle, RotateCcw, XCircle } from "lucide-react";
import type { TermQuiz } from "@/data/terms";
import { useQuizProgress } from "./ProgressProvider";
import { InlineText } from "./InlineText";

interface QuizBoxProps {
  slug: string;
  quiz: TermQuiz;
}

export function QuizBox({ slug, quiz }: QuizBoxProps) {
  const { revealed, total, markRevealed, isRevealed } = useQuizProgress();
  const [selected, setSelected] = useState<string | null>(null);
  const [localShown, setLocalShown] = useState(false);
  const [retried, setRetried] = useState(false);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const alreadyRevealed = isRevealed(slug);
  const showAnswer = !retried && (localShown || alreadyRevealed);

  const handleReveal = () => {
    setRetried(false);
    setLocalShown(true);
    markRevealed(slug);
  };

  const handleRetry = () => {
    setSelected(null);
    setLocalShown(false);
    setRetried(true);
  };

  const handleOptionKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = quiz.options.length;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      const nextIdx = (idx + 1) % count;
      setSelected(quiz.options[nextIdx]);
      optionRefs.current[nextIdx]?.focus();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      const prevIdx = (idx - 1 + count) % count;
      setSelected(quiz.options[prevIdx]);
      optionRefs.current[prevIdx]?.focus();
    }
  };

  return (
    <section
      aria-labelledby={`quiz-heading-${slug}`}
      className="rounded-xl border border-line bg-surface-card p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-purple-600 dark:text-purple-400" aria-hidden="true" />
          <h2 id={`quiz-heading-${slug}`} className="text-base font-semibold text-ink">
            Quick Check
          </h2>
        </div>
        <div
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-3 py-1 text-xs font-medium text-ink-muted"
          aria-live="polite"
        >
          <span>
            {revealed.length} / {total} revealed
          </span>
        </div>
      </div>

      <p className="mb-4 text-sm font-medium leading-relaxed text-ink">
        <InlineText text={quiz.question} />
      </p>

      <div className="space-y-2" role="radiogroup" aria-label="Quiz options">
        {quiz.options.map((opt, idx) => {
          const isSelected = selected === opt;
          const isCorrect = opt === quiz.answer;
          const tabIdx = selected ? (isSelected ? 0 : -1) : idx === 0 ? 0 : -1;
          let stateClass =
            "border-line bg-surface hover:border-line-strong text-ink";
          if (showAnswer && isCorrect) {
            stateClass =
              "border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/80 dark:bg-emerald-950/50 dark:text-emerald-100";
          } else if (showAnswer && isSelected && !isCorrect) {
            stateClass =
              "border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-500/80 dark:bg-rose-950/50 dark:text-rose-100";
          } else if (isSelected) {
            stateClass =
              "border-blue-500 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-100";
          }

          return (
            <button
              key={opt}
              ref={(el) => {
                optionRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              tabIndex={tabIdx}
              aria-checked={isSelected}
              onClick={() => setSelected(opt)}
              onKeyDown={(e) => handleOptionKeyDown(e, idx)}
              className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${stateClass}`}
            >
              <span>
                <InlineText text={opt} />
              </span>
              {showAnswer && isCorrect && (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-label="Correct answer"
                />
              )}
              {showAnswer && isSelected && !isCorrect && (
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
        {!showAnswer ? (
          <button
            type="button"
            onClick={handleReveal}
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-surface transition-opacity hover:opacity-90"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Show answer
          </button>
        ) : (
          <div className="w-full space-y-3">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm dark:border-emerald-900 dark:bg-emerald-950/30">
              <p className="mb-1 font-semibold text-emerald-900 dark:text-emerald-200">
                Answer: <InlineText text={quiz.answer} />
              </p>
              <p className="leading-relaxed text-emerald-900/90 dark:text-emerald-100/90">
                <InlineText text={quiz.explanation} />
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Try again
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
