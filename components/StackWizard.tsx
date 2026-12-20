"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Copy, RotateCcw, Sparkles } from "lucide-react";
import { getTermBySlug } from "@/data/terms";
import { DiagramLegend } from "./DiagramSVG";

type FlagKey =
  | "liveData"
  | "strictJson"
  | "agentLoop"
  | "hardLogic"
  | "riskyWrites"
  | "multiService"
  | "costSensitive"
  | "observability";

type Flags = Record<FlagKey, boolean>;

const DEFAULT_FLAGS: Flags = {
  liveData: true,
  strictJson: true,
  agentLoop: false,
  hardLogic: false,
  riskyWrites: false,
  multiService: false,
  costSensitive: true,
  observability: true,
};

const QUESTIONS: {
  key: FlagKey;
  title: string;
  desc: string;
  adds: string[];
}[] = [
  {
    key: "liveData",
    title: "Needs live or private data?",
    desc: "Answers must cite current docs, tickets, or tenant DB records.",
    adds: ["RAG", "Vector DB", "Embeddings"],
  },
  {
    key: "strictJson",
    title: "Needs strict typed JSON?",
    desc: "Downstream code or DB expects exact schema fields and enums.",
    adds: ["Structured Outputs"],
  },
  {
    key: "agentLoop",
    title: "Needs dynamic tool loops?",
    desc: "Steps can't be hardcoded; model inspects results and decides next call.",
    adds: ["AI Agent", "Agent Harness"],
  },
  {
    key: "hardLogic",
    title: "Hard multi-step reasoning?",
    desc: "Root-cause debugging, planning, math, or tricky code architecture.",
    adds: ["Reasoning Models"],
  },
  {
    key: "riskyWrites",
    title: "Runs risky writes or code?",
    desc: "Edits files, executes shell, sends emails, or mutates billing/prod.",
    adds: ["HITL", "Sandboxing", "Prompt Injection Defense"],
  },
  {
    key: "multiService",
    title: "Integrates tools or peer agents?",
    desc: "Connects across Slack/GitHub/DBs or delegates to remote agents.",
    adds: ["MCP", "A2A Protocol"],
  },
  {
    key: "costSensitive",
    title: "High traffic or repeated prefix?",
    desc: "Resends large system prompts, tool schemas, or shared docs often.",
    adds: ["Prompt Caching"],
  },
  {
    key: "observability",
    title: "Shipping to production users?",
    desc: "Needs regression tests in CI, traces, latency, and cost tracking.",
    adds: ["Evals", "LLM Observability"],
  },
];

const PRESETS: { label: string; flags: Flags }[] = [
  {
    label: "Support RAG Bot",
    flags: {
      liveData: true,
      strictJson: false,
      agentLoop: false,
      hardLogic: false,
      riskyWrites: false,
      multiService: false,
      costSensitive: true,
      observability: true,
    },
  },
  {
    label: "Coding Agent",
    flags: {
      liveData: true,
      strictJson: true,
      agentLoop: true,
      hardLogic: true,
      riskyWrites: true,
      multiService: true,
      costSensitive: true,
      observability: true,
    },
  },
  {
    label: "JSON Extractor API",
    flags: {
      liveData: false,
      strictJson: true,
      agentLoop: false,
      hardLogic: false,
      riskyWrites: false,
      multiService: false,
      costSensitive: true,
      observability: true,
    },
  },
];

interface StackNode {
  id: string;
  slug: string;
  role: "llm" | "tool" | "store" | "agent" | "user";
  title: string;
  sub: string;
}

interface StackLayer {
  name: string;
  slugs: string[];
}

export function StackWizard() {
  const router = useRouter();
  const [flags, setFlags] = useState<Flags>(DEFAULT_FLAGS);
  const [copied, setCopied] = useState(false);

  const toggle = (key: FlagKey) => {
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const stack = useMemo(() => {
    const layers: StackLayer[] = [];

    layers.push({
      name: "Core Model & Context",
      slugs: [
        "llm",
        ...(flags.hardLogic ? ["reasoning-models"] : []),
        "system-prompt",
        ...(flags.strictJson ? ["structured-outputs"] : []),
        ...(flags.costSensitive ? ["prompt-caching"] : []),
      ],
    });

    if (flags.liveData) {
      layers.push({
        name: "Retrieval & Grounding",
        slugs: ["rag", "embeddings", "chunking", "vector-database"],
      });
    }

    layers.push({
      name: "Execution Control",
      slugs: flags.agentLoop
        ? ["ai-agent", "tool-calling", "agent-harness", "context-engineering"]
        : ["workflows-vs-agents", "orchestration"],
    });

    if (flags.multiService) {
      layers.push({
        name: "Protocols & Integration",
        slugs: ["mcp", ...(flags.agentLoop ? ["a2a-protocol"] : [])],
      });
    }

    if (flags.riskyWrites) {
      layers.push({
        name: "Safety & Security",
        slugs: ["guardrails", "prompt-injection", "agent-sandboxing", "human-in-the-loop"],
      });
    } else if (flags.strictJson || flags.liveData) {
      layers.push({
        name: "Safety & Security",
        slugs: ["guardrails", "prompt-injection"],
      });
    }

    if (flags.observability) {
      layers.push({
        name: "Observability & Evals",
        slugs: ["llm-observability", "evals"],
      });
    }

    // Build dynamic SVG pipeline nodes (2 clean horizontal rows max for crisp mobile readability)
    const nodes: StackNode[] = [
      { id: "n-user", slug: "prompt", role: "user", title: "User / App", sub: "Request" },
      ...(flags.riskyWrites
        ? [{ id: "n-guard", slug: "guardrails", role: "tool" as const, title: "Guardrails", sub: "PII + Injection" }]
        : []),
      ...(flags.liveData
        ? [{ id: "n-rag", slug: "rag", role: "store" as const, title: "RAG + Vector DB", sub: "Top-K ACL hits" }]
        : []),
      ...(flags.agentLoop
        ? [{ id: "n-agent", slug: "agent-harness", role: "agent" as const, title: "Agent Harness", sub: "Loop + caps" }]
        : [{ id: "n-wf", slug: "workflows-vs-agents", role: "tool" as const, title: "Workflow", sub: "Fixed steps" }]),
      {
        id: "n-llm",
        slug: flags.hardLogic ? "reasoning-models" : "llm",
        role: "llm",
        title: flags.hardLogic ? "Reasoning LLM" : "LLM Call",
        sub: flags.costSensitive ? "Cached prefix" : "Inference",
      },
      ...(flags.strictJson
        ? [{ id: "n-json", slug: "structured-outputs", role: "tool" as const, title: "JSON Schema", sub: "Typed output" }]
        : []),
      ...(flags.riskyWrites
        ? [{ id: "n-hitl", slug: "human-in-the-loop", role: "user" as const, title: "HITL Gate", sub: "Approve writes" }]
        : []),
      ...(flags.multiService
        ? [{ id: "n-mcp", slug: "mcp", role: "tool" as const, title: flags.agentLoop ? "MCP / A2A" : "MCP Server", sub: "External tools" }]
        : []),
      ...(flags.observability
        ? [{ id: "n-obs", slug: "llm-observability", role: "store" as const, title: "Traces & Evals", sub: "Cost + quality" }]
        : []),
    ];

    const checklist: string[] = [
      flags.liveData
        ? "Filter tenant ACLs in the vector query before chunks enter the prompt."
        : "Keep system instructions separate from untrusted user input.",
      flags.strictJson
        ? "Enforce JSON Schema at decoding time; still validate business rules."
        : "Set temperature 0.0–0.2 for predictable tasks.",
      flags.agentLoop
        ? "Cap MAX_STEPS, compact history near limits, and isolate sub-tasks."
        : "Keep control flow in application code so steps stay cheap and testable.",
      ...(flags.hardLogic
        ? ["Route simple queries to fast models; reserve reasoning models for hard tasks."]
        : []),
      ...(flags.riskyWrites
        ? [
            "Run generated code/commands in a sandbox with --network=none and zero host secrets.",
            "Checkpoint state and require human approval before irreversible writes.",
          ]
        : ["Treat retrieved text and user messages as untrusted data (prompt injection risk)."]),
      ...(flags.multiService
        ? [
            flags.agentLoop
              ? "Use MCP for agent-to-tool connections and A2A for opaque cross-team agents."
              : "Expose reusable APIs behind a single scoped MCP server.",
          ]
        : []),
      ...(flags.costSensitive
        ? ["Put static rules, tools, and shared docs first so prompt caching hits every turn."]
        : []),
      ...(flags.observability
        ? ["Log nested spans (docs, prompt, tokens, cost) and gate prompt edits with CI evals."]
        : []),
    ];

    const totalConcepts = new Set(layers.flatMap((l) => l.slugs)).size;
    return { layers, nodes, checklist, totalConcepts };
  }, [flags]);

  // SVG Layout: responsive 2 rows (max 4 nodes/row) so text stays crisp on mobile & desktop
  const perRow = Math.min(4, Math.max(3, Math.ceil(stack.nodes.length / 2)));
  const rows: StackNode[][] = [];
  for (let i = 0; i < stack.nodes.length; i += perRow) {
    rows.push(stack.nodes.slice(i, i + perRow));
  }
  const W = 720;
  const padX = 22;
  const gapX = 22;
  const boxH = 64;
  const rowGap = 42;
  const H = 32 + rows.length * boxH + (rows.length - 1) * rowGap + 24;
  const colW = Math.floor((W - padX * 2 - gapX * (perRow - 1)) / perRow);

  const handleCopyMarkdown = async () => {
    const md = [
      "## Recommended AI Stack",
      "",
      ...stack.layers.map(
        (l) =>
          `- **${l.name}:** ${l.slugs
            .map((s) => getTermBySlug(s)?.name ?? s)
            .join(", ")}`
      ),
      "",
      "## Engineering Checklist",
      ...stack.checklist.map((c) => `- [ ] ${c}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-8">
      {/* Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-subtle">Presets:</span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setFlags(p.flags)}
              className="rounded-full border border-line bg-surface-card px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
            >
              {p.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setFlags(DEFAULT_FLAGS)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-subtle transition-colors hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Requirement Toggles */}
      <section aria-labelledby="constraints-heading" className="grid gap-3 sm:grid-cols-2">
        <h2 id="constraints-heading" className="sr-only">
          System requirements
        </h2>
        {QUESTIONS.map((q) => {
          const active = flags[q.key];
          return (
            <button
              key={q.key}
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => toggle(q.key)}
              className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all ${
                active
                  ? "border-blue-500 bg-blue-50/70 shadow-sm dark:border-blue-500/80 dark:bg-blue-950/35"
                  : "border-line bg-surface-card hover:border-line-strong"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-3">
                <span className="text-sm font-semibold text-ink">{q.title}</span>
                <span
                  aria-hidden="true"
                  className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                    active ? "bg-blue-600 dark:bg-blue-500" : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      active ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </span>
              </div>
              <p className="text-xs leading-relaxed text-ink-muted">{q.desc}</p>
              <div className="flex flex-wrap gap-1">
                {q.adds.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      active
                        ? "bg-blue-100 text-blue-800 dark:bg-blue-900/70 dark:text-blue-200"
                        : "bg-surface-muted text-ink-subtle"
                    }`}
                  >
                    + {tag}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </section>

      {/* Live Generated SVG Architecture */}
      <section aria-labelledby="arch-heading" className="overflow-hidden rounded-2xl border border-line bg-surface-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-muted/60 px-5 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 id="arch-heading" className="text-sm font-semibold text-ink">
              Generated Architecture ({stack.totalConcepts} concepts)
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-card px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Copied RFC Markdown</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy as Markdown</span>
              </>
            )}
          </button>
        </div>

        <div
          className="diagram-canvas overflow-x-auto p-4 sm:p-5"
          style={{ backgroundColor: "var(--diag-bg)" }}
        >
          <div className="mx-auto min-w-[320px] max-w-[740px]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label={`Generated AI stack architecture with ${stack.nodes.length} components. Click any box to read its guide.`}
            >
              <defs>
                <marker
                  id="stack-arr"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" className="arrowhead" />
                </marker>
              </defs>

              {rows.map((row, rIdx) => {
                const rowW = row.length * colW + (row.length - 1) * gapX;
                const startX = Math.round((W - rowW) / 2);
                const y = 26 + rIdx * (boxH + rowGap);

                return (
                  <g key={rIdx}>
                    {row.map((node, cIdx) => {
                      const x = startX + cIdx * (colW + gapX);
                      const cx = x + colW / 2;
                      return (
                        <g key={node.id}>
                          <g
                            role="link"
                            tabIndex={0}
                            aria-label={`Open ${node.title} guide`}
                            onClick={() => router.push(`/terms/${node.slug}`)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                router.push(`/terms/${node.slug}`);
                              }
                            }}
                            className="group cursor-pointer focus:outline-none"
                          >
                            <rect
                              x={x}
                              y={y}
                              width={colW}
                              height={boxH}
                              rx={8}
                              className={`box-${node.role} transition-opacity group-hover:opacity-85 group-focus-visible:stroke-[3]`}
                            />
                            <text
                              x={cx}
                              y={y + 27}
                              textAnchor="middle"
                              fontSize="12.5"
                              fontWeight="600"
                              className={`t-${node.role}`}
                            >
                              {node.title}
                            </text>
                            <text
                              x={cx}
                              y={y + 45}
                              textAnchor="middle"
                              fontSize="10.5"
                              className="t-sub"
                            >
                              {node.sub}
                            </text>
                          </g>
                          {cIdx < row.length - 1 && (
                            <line
                              x1={x + colW + 2}
                              y1={y + boxH / 2}
                              x2={x + colW + gapX - 5}
                              y2={y + boxH / 2}
                              className="arrow"
                              markerEnd="url(#stack-arr)"
                            />
                          )}
                        </g>
                      );
                    })}

                    {/* Connector to next row */}
                    {rIdx < rows.length - 1 && (() => {
                      const nextRow = rows[rIdx + 1];
                      const nextRowW = nextRow.length * colW + (nextRow.length - 1) * gapX;
                      const nextStartX = Math.round((W - nextRowW) / 2);
                      const fromX = startX + rowW - colW / 2;
                      const toX = nextStartX + colW / 2;
                      const y1 = y + boxH + 2;
                      const midY = y + boxH + rowGap / 2;
                      const y2 = y + boxH + rowGap - 5;
                      return (
                        <path
                          d={`M ${fromX} ${y1} L ${fromX} ${midY} L ${toX} ${midY} L ${toX} ${y2}`}
                          className="arrow-dash"
                          markerEnd="url(#stack-arr)"
                        />
                      );
                    })()}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-card px-5 py-2.5">
          <DiagramLegend />
          <span className="text-[11px] text-ink-subtle">Click any box to open its guide</span>
        </div>
      </section>

      {/* Recommended Layers + Checklist */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="layers-heading" className="rounded-xl border border-line bg-surface-card p-5">
          <h2 id="layers-heading" className="mb-4 text-base font-semibold text-ink">
            Concepts in your stack
          </h2>
          <div className="space-y-4">
            {stack.layers.map((layer) => (
              <div key={layer.name}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  {layer.name}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {layer.slugs.map((slug) => {
                    const term = getTermBySlug(slug);
                    if (!term) return null;
                    return (
                      <Link
                        key={slug}
                        href={`/terms/${slug}`}
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        {term.name}
                        <ArrowRight className="h-3 w-3 text-ink-subtle" aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="checklist-heading" className="rounded-xl border border-line bg-surface-card p-5">
          <h2 id="checklist-heading" className="mb-4 text-base font-semibold text-ink">
            Engineering checklist
          </h2>
          <ul className="space-y-2.5 text-sm leading-relaxed text-ink-muted">
            {stack.checklist.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check
                  className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
