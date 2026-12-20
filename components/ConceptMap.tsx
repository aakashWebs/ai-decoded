"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { categories, getCategoryBySlug, type CategorySlug } from "@/data/categories";
import { getTermBySlug, getTermsByCategory, terms, type Term } from "@/data/terms";
import { useQuizProgress } from "./ProgressProvider";

interface NodePos {
  term: Term;
  x: number;
  y: number;
  w: number;
  h: number;
  role: "llm" | "tool" | "store" | "agent" | "user";
}

const CAT_ROLE: Record<CategorySlug, NodePos["role"]> = {
  foundations: "llm",
  retrieval: "store",
  agents: "agent",
  "protocols-and-extensions": "tool",
  frameworks: "user",
  "inference-and-production": "llm",
  "observability-and-evals": "store",
  "safety-and-security": "tool",
};

const W = 980;
const NODE_H = 28;
const NODE_W = 148;
const ROW_TOP_GAP = 36;
const CAT_GAP = 22;

export function ConceptMap() {
  const { isRevealed, revealed, total } = useQuizProgress();
  const [selectedSlug, setSelectedSlug] = useState<string>("rag");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategorySlug | "all">("all");

  const focusSlug = hoveredSlug ?? selectedSlug;

  // Deterministic horizontal swimlane layout per category (zero overlapping text)
  const layout = useMemo(() => {
    const nodes: NodePos[] = [];
    const posBySlug = new Map<string, NodePos>();
    const headers: { cat: (typeof categories)[number]; y: number; height: number }[] = [];

    let curY = 18;
    const cols = 5;
    const padX = 28;
    const gapX = Math.floor((W - padX * 2 - cols * NODE_W) / (cols - 1));

    for (const cat of categories) {
      const catTerms = getTermsByCategory(cat.slug);
      const rows = Math.ceil(catTerms.length / cols);
      const bandH = ROW_TOP_GAP + rows * NODE_H + (rows - 1) * 10 + 16;
      headers.push({ cat, y: curY, height: bandH });

      catTerms.forEach((term, idx) => {
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const x = padX + c * (NODE_W + gapX);
        const y = curY + ROW_TOP_GAP + r * (NODE_H + 10);
        const node: NodePos = { term, x, y, w: NODE_W, h: NODE_H, role: CAT_ROLE[cat.slug] };
        nodes.push(node);
        posBySlug.set(term.slug, node);
      });

      curY += bandH + CAT_GAP;
    }

    // Build deduplicated undirected edges from `term.related`
    const edgeSet = new Set<string>();
    const edges: { from: NodePos; to: NodePos; key: string }[] = [];
    for (const term of terms) {
      const from = posBySlug.get(term.slug);
      if (!from) continue;
      for (const rel of term.related) {
        const to = posBySlug.get(rel);
        if (!to) continue;
        const key = [term.slug, rel].sort().join("--");
        if (edgeSet.has(key)) continue;
        edgeSet.add(key);
        edges.push({ from, to, key });
      }
    }

    // Build symmetric neighbor map
    const neighbors = new Map<string, Set<string>>();
    for (const t of terms) neighbors.set(t.slug, new Set());
    for (const e of edges) {
      neighbors.get(e.from.term.slug)?.add(e.to.term.slug);
      neighbors.get(e.to.term.slug)?.add(e.from.term.slug);
    }

    return { nodes, edges, headers, neighbors, height: curY + 4 };
  }, []);

  const activeNeighbors = focusSlug ? layout.neighbors.get(focusSlug) ?? new Set<string>() : new Set<string>();
  const selectedTerm = getTermBySlug(selectedSlug) ?? terms[0];
  const selectedCat = getCategoryBySlug(selectedTerm.category);
  const selectedNeighbors = Array.from(layout.neighbors.get(selectedTerm.slug) ?? [])
    .map((s) => getTermBySlug(s))
    .filter((t): t is Term => Boolean(t));

  return (
    <div className="space-y-6">
      {/* Filters + progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter map by category">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              categoryFilter === "all"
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
              onClick={() => setCategoryFilter(cat.slug)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                categoryFilter === cat.slug
                  ? "border-ink bg-ink text-surface"
                  : "border-line bg-surface-card text-ink-muted hover:text-ink"
              }`}
            >
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${cat.accentDot}`} />
              {cat.shortName}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-subtle">
          <span className="font-mono">
            {revealed.length}/{total} quizzes done
          </span>
          {(categoryFilter !== "all" || selectedSlug !== "rag") && (
            <button
              type="button"
              onClick={() => {
                setCategoryFilter("all");
                setSelectedSlug("rag");
              }}
              className="inline-flex items-center gap-1 hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Map + Inspector */}
      <div className="grid gap-5 xl:grid-cols-[1fr_290px]">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface-card shadow-sm">
          <div
            className="diagram-canvas overflow-x-auto p-3 sm:p-4"
            style={{ backgroundColor: "var(--diag-bg)" }}
          >
            <div className="min-w-[680px]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox={`0 0 ${W} ${layout.height}`}
                role="img"
                aria-label="Interactive AI concept dependency map across 8 categories and 37 terms"
              >
                {/* Category bands */}
                {layout.headers.map(({ cat, y, height }) => {
                  const dimmed = categoryFilter !== "all" && categoryFilter !== cat.slug;
                  return (
                    <g key={cat.slug} style={{ opacity: dimmed ? 0.25 : 1, transition: "opacity 180ms ease" }}>
                      <rect
                        x={14}
                        y={y}
                        width={W - 28}
                        height={height}
                        rx={10}
                        className="panel"
                      />
                      <text
                        x={28}
                        y={y + 22}
                        fontSize="11.5"
                        fontWeight="700"
                        className="t-sub"
                        style={{ textTransform: "uppercase", letterSpacing: "0.06em" }}
                      >
                        {cat.name}
                      </text>
                    </g>
                  );
                })}

                {/* Edges */}
                {layout.edges.map(({ from, to, key }) => {
                  const connectedToFocus =
                    from.term.slug === focusSlug || to.term.slug === focusSlug;
                  const inFilter =
                    categoryFilter === "all" ||
                    from.term.category === categoryFilter ||
                    to.term.category === categoryFilter;
                  const x1 = from.x + from.w / 2;
                  const y1 = from.y + from.h / 2;
                  const x2 = to.x + to.w / 2;
                  const y2 = to.y + to.h / 2;
                  const mx = (x1 + x2) / 2;
                  const cy = y1 === y2 ? y1 - 20 : (y1 + y2) / 2;

                  return (
                    <path
                      key={key}
                      d={`M ${x1} ${y1} Q ${mx} ${cy} ${x2} ${y2}`}
                      fill="none"
                      stroke={connectedToFocus ? "#2563eb" : "var(--diag-divider)"}
                      strokeWidth={connectedToFocus ? 2 : 1}
                      style={{
                        opacity: connectedToFocus ? 0.92 : inFilter ? 0.28 : 0.06,
                        transition: "opacity 160ms ease, stroke 160ms ease",
                      }}
                    />
                  );
                })}

                {/* Nodes */}
                {layout.nodes.map((node) => {
                  const isFocused = node.term.slug === focusSlug;
                  const isNeighbor = activeNeighbors.has(node.term.slug);
                  const inFilter =
                    categoryFilter === "all" || node.term.category === categoryFilter;
                  const done = isRevealed(node.term.slug);
                  const dim = !isFocused && !isNeighbor && !hoveredSlug && categoryFilter === "all"
                    ? 0.65
                    : !isFocused && !isNeighbor
                      ? 0.24
                      : !inFilter && !isFocused && !isNeighbor
                        ? 0.22
                        : 1;

                  const label =
                    node.term.name.length > 20
                      ? `${node.term.name.slice(0, 18)}…`
                      : node.term.name;

                  return (
                    <g
                      key={node.term.slug}
                      role="button"
                      tabIndex={0}
                      aria-label={`${node.term.name}${done ? " (quiz completed)" : ""}`}
                      onClick={() => setSelectedSlug(node.term.slug)}
                      onMouseEnter={() => setHoveredSlug(node.term.slug)}
                      onMouseLeave={() => setHoveredSlug(null)}
                      onFocus={() => setHoveredSlug(node.term.slug)}
                      onBlur={() => setHoveredSlug(null)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedSlug(node.term.slug);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                      style={{ opacity: dim, transition: "opacity 160ms ease" }}
                    >
                      <rect
                        x={node.x}
                        y={node.y}
                        width={node.w}
                        height={node.h}
                        rx={7}
                        className={`box-${node.role}`}
                        style={{ strokeWidth: isFocused ? 2.8 : isNeighbor ? 2 : 1.5 }}
                      />
                      <text
                        x={node.x + node.w / 2 - (done ? 5 : 0)}
                        y={node.y + 18}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={isFocused ? "700" : "600"}
                        className={`t-${node.role}`}
                      >
                        {label}
                      </text>
                      {done && (
                        <circle
                          cx={node.x + node.w - 11}
                          cy={node.y + node.h / 2}
                          r={4}
                          fill="#16a34a"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-card px-4 py-2.5 text-[11px] text-ink-subtle">
            <span>Hover or click any node to trace connected concepts ({layout.edges.length} links)</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
              Quiz completed
            </span>
          </div>
        </div>

        {/* Selected Node Inspector */}
        <aside
          aria-label="Selected concept details"
          className="flex h-fit flex-col gap-4 rounded-2xl border border-line bg-surface-card p-5 shadow-sm xl:sticky xl:top-24"
        >
          <div className="space-y-2">
            {selectedCat && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${selectedCat.badgeClass}`}
              >
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${selectedCat.accentDot}`} />
                {selectedCat.shortName}
              </span>
            )}
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold tracking-tight text-ink">
                {selectedTerm.name}
              </h2>
              {isRevealed(selectedTerm.slug) && (
                <CheckCircle2
                  className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-label="Quiz revealed"
                />
              )}
            </div>
            <p className="text-sm leading-relaxed text-ink-muted">
              {selectedTerm.shortDefinition}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              Connected concepts ({selectedNeighbors.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {selectedNeighbors.map((n) => (
                <button
                  key={n.slug}
                  type="button"
                  onClick={() => setSelectedSlug(n.slug)}
                  className="rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-ink transition-colors hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {n.name}
                </button>
              ))}
            </div>
          </div>

          <Link
            href={`/terms/${selectedTerm.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-surface transition-opacity hover:opacity-90"
          >
            Open term guide
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
