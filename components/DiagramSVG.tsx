"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { DIAGRAM_LEGEND } from "@/data/categories";

interface DiagramSVGProps {
  index: number;
  kindLabel: string;
  title: string;
  alt: string;
  svg: string;
  showLegend?: boolean;
}

interface ParsedSequence {
  svg: string;
  labels: string[];
}

function decodeXml(str: string): string {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/**
 * Wraps each step (4 consecutive SVG nodes: line|path, circle, num text, label text)
 * inside a <g class="seq-step" data-step="k"> group for deterministic SSR-safe stepping.
 */
function parseSequenceSvg(rawSvg: string, activeStep: number | null): ParsedSequence {
  const stepRegex =
    /(<(?:line|path)[^>]*marker-end="url\([^"]+\)"[^>]*\/>)(<circle[^>]*\/>)(<text[^>]*>\d+<\/text>)(<text[^>]*>([^<]*)<\/text>)/g;
  const labels: string[] = [];
  let idx = 0;

  const svg = rawSvg.replace(stepRegex, (_m, shape, circle, numText, labelText, rawLabel) => {
    const stepNum = idx++;
    labels.push(decodeXml(rawLabel));
    let cls = "seq-step";
    if (activeStep !== null) {
      if (stepNum < activeStep) cls += " is-done";
      else if (stepNum === activeStep) cls += " is-active";
      else cls += " is-future";
    }
    return `<g class="${cls}" data-step="${stepNum}">${shape}${circle}${numText}${labelText}</g>`;
  });

  return { svg, labels };
}

export function DiagramLegend() {
  return (
    <ul
      aria-label="Diagram color legend"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted"
    >
      {DIAGRAM_LEGEND.map((item) => (
        <li key={item.key} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`inline-block h-3 w-3 rounded-[3px] border ${item.swatchClass}`}
          />
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function DiagramSVG({
  index,
  kindLabel,
  title,
  alt,
  svg,
  showLegend = false,
}: DiagramSVGProps) {
  const captionId = useId();
  const isSequence = kindLabel === "Step-by-step sequence";
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(false);
    setActiveStep(null);
  }, [svg]);

  const parsed = useMemo(
    () => (isSequence ? parseSequenceSvg(svg, activeStep) : { svg, labels: [] }),
    [isSequence, svg, activeStep]
  );

  const totalSteps = parsed.labels.length;

  useEffect(() => {
    if (!playing || totalSteps === 0) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => {
        if (prev === null) return 0;
        if (prev >= totalSteps - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1350);
    return () => window.clearInterval(timer);
  }, [playing, totalSteps]);

  const handlePlayToggle = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (activeStep === null || activeStep >= totalSteps - 1) {
      setActiveStep(0);
    }
    setPlaying(true);
  };

  const handlePrev = () => {
    setPlaying(false);
    setActiveStep((prev) => {
      if (prev === null) return totalSteps - 1;
      return Math.max(0, prev - 1);
    });
  };

  const handleNext = () => {
    setPlaying(false);
    setActiveStep((prev) => {
      if (prev === null) return 0;
      return Math.min(totalSteps - 1, prev + 1);
    });
  };

  const handleReset = () => {
    setPlaying(false);
    setActiveStep(null);
  };

  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-surface-card shadow-sm">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-muted/60 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 items-center rounded bg-ink px-1.5 font-mono text-[11px] font-semibold text-surface">
            {String.fromCharCode(97 + index)}
          </span>
          <span className="text-sm font-semibold text-ink">{title}</span>
        </div>
        <span className="text-xs font-medium text-ink-subtle">{kindLabel}</span>
      </figcaption>

      <div
        className="diagram-canvas overflow-x-auto p-3 sm:p-4"
        style={{ backgroundColor: "var(--diag-bg)" }}
      >
        <div
          className="mx-auto min-w-[300px] max-w-[680px]"
          aria-describedby={captionId}
          dangerouslySetInnerHTML={{ __html: parsed.svg }}
        />
      </div>

      {isSequence && totalSteps > 1 && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-card px-4 py-2.5"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              handleNext();
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              handlePrev();
            }
          }}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePlayToggle}
              aria-label={playing ? "Pause step-through" : "Play step-through"}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Step through</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handlePrev}
              disabled={activeStep === 0}
              aria-label="Previous step"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:text-ink disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={activeStep === totalSteps - 1}
              aria-label="Next step"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:text-ink disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            {activeStep !== null && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Show all steps"
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All</span>
              </button>
            )}
          </div>

          <div className="flex min-w-0 items-center gap-2 text-xs" aria-live="polite">
            {activeStep !== null ? (
              <>
                <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                  {activeStep + 1}/{totalSteps}
                </span>
                <span className="truncate font-medium text-ink">
                  {parsed.labels[activeStep]}
                </span>
              </>
            ) : (
              <span className="text-ink-subtle">
                {totalSteps} steps · click Play to animate
              </span>
            )}
          </div>
        </div>
      )}

      <p id={captionId} className="sr-only">
        {alt}
      </p>
      {showLegend && (
        <div className="border-t border-line bg-surface-card px-4 py-2.5">
          <DiagramLegend />
        </div>
      )}
    </figure>
  );
}
