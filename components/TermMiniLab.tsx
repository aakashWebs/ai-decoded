"use client";

import React, { useMemo, useState } from "react";
import { FlaskConical } from "lucide-react";

const CHIP_COLORS = [
  "bg-blue-100 text-blue-900 border-blue-200 dark:bg-blue-950/70 dark:text-blue-200 dark:border-blue-800",
  "bg-purple-100 text-purple-900 border-purple-200 dark:bg-purple-950/70 dark:text-purple-200 dark:border-purple-800",
  "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800",
  "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800",
  "bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-800",
];

function approximateTokenize(text: string): string[] {
  if (!text) return [];
  const rough = text.match(/[A-Z]?[a-z]+|[A-Z]+(?![a-z])|[0-9]{1,3}|[^\sA-Za-z0-9]|\s+/g) ?? [];
  const out: string[] = [];
  for (const part of rough) {
    if (/^\s+$/.test(part)) continue;
    if (part.length > 8 && /^[A-Za-z]+$/.test(part)) {
      for (let i = 0; i < part.length; i += 5) {
        out.push(part.slice(i, i + 5));
      }
    } else {
      out.push(part);
    }
  }
  return out;
}

function TokenLab() {
  const [text, setText] = useState(
    'function parseJWT_v2(token) { return decode("ai-decoded"); }'
  );
  const tokens = useMemo(() => approximateTokenize(text), [text]);
  const words = useMemo(
    () => text.trim().split(/\s+/).filter(Boolean).length,
    [text]
  );
  const ratio = words > 0 ? (tokens.length / words).toFixed(2) : "0.00";

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="tok-input" className="mb-1.5 block text-xs font-medium text-ink-muted">
          Type English or code to see how subword splitting grows token count
        </label>
        <textarea
          id="tok-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-sm text-ink focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-line bg-surface p-2.5">
          <p className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400">
            {tokens.length}
          </p>
          <p className="text-[11px] text-ink-subtle">Tokens (approx.)</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-2.5">
          <p className="font-mono text-lg font-bold text-ink">{words}</p>
          <p className="text-[11px] text-ink-subtle">Words</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-2.5">
          <p className="font-mono text-lg font-bold text-ink">{ratio}x</p>
          <p className="text-[11px] text-ink-subtle">Tokens / word</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-lg border border-line bg-surface p-3" aria-label="Token chips">
        {tokens.length > 0 ? (
          tokens.map((tok, i) => (
            <span
              key={`${tok}-${i}`}
              className={`rounded border px-1.5 py-0.5 font-mono text-xs ${CHIP_COLORS[i % CHIP_COLORS.length]}`}
            >
              {tok}
            </span>
          ))
        ) : (
          <span className="text-xs text-ink-subtle">Start typing to inspect tokens.</span>
        )}
      </div>
      <p className="text-[11px] text-ink-subtle">
        Visual approximation — exact IDs vary by model tokenizer (`o200k_base`, SentencePiece, etc.).
      </p>
    </div>
  );
}

const BASE_LOGITS = [
  { token: "pgvector", logit: 3.4 },
  { token: "Qdrant", logit: 2.7 },
  { token: "Pinecone", logit: 2.3 },
  { token: "Weaviate", logit: 1.6 },
  { token: "banana", logit: 0.2 },
];

function TemperatureLab() {
  const [temp, setTemp] = useState(0.7);

  const probs = useMemo(() => {
    const t = Math.max(0.05, temp);
    const maxLogit = Math.max(...BASE_LOGITS.map((x) => x.logit / t));
    const exps = BASE_LOGITS.map((x) => Math.exp(x.logit / t - maxLogit));
    const sum = exps.reduce((a, b) => a + b, 0);
    return BASE_LOGITS.map((x, i) => ({
      token: x.token,
      pct: (exps[i] / sum) * 100,
    }));
  }, [temp]);

  const mode =
    temp <= 0.2
      ? "Focused & repeatable (JSON, SQL, code)"
      : temp <= 0.8
        ? "Balanced (general Q&A, docs)"
        : "Creative & risky (brainstorming, copy)";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-ink-muted">
          Next token after: <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-ink">&quot;For Postgres RAG, use ___&quot;</code>
        </span>
        <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
          T = {temp.toFixed(1)}
        </span>
      </div>

      <div>
        <label htmlFor="temp-slider" className="sr-only">
          Temperature slider
        </label>
        <input
          id="temp-slider"
          type="range"
          min={0}
          max={1.5}
          step={0.1}
          value={temp}
          onChange={(e) => setTemp(Number(e.target.value))}
          className="w-full accent-blue-600"
        />
        <div className="mt-1 flex justify-between text-[11px] text-ink-subtle">
          <span>0.0 (Deterministic)</span>
          <span>{mode}</span>
          <span>1.5 (Random)</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {probs.map((item) => (
          <div key={item.token} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-medium text-ink">{item.token}</span>
              <span className="font-mono text-ink-muted">{item.pct.toFixed(1)}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-200 dark:bg-blue-400"
                style={{ width: `${Math.max(1, item.pct)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const DEFAULT_DOC =
  "RAG combines offline indexing with online retrieval. First, chunk documents by headings instead of arbitrary character limits. Next, embed each chunk into a numeric vector and save it with tenant metadata. Keep 10 to 15 percent overlap so facts spanning two chunks stay intact. At query time, filter permissions inside the vector database before passing snippets to the LLM.";

function ChunkingLab() {
  const [text, setText] = useState(DEFAULT_DOC);
  const [size, setSize] = useState(20);
  const [overlap, setOverlap] = useState(5);

  const safeOverlap = Math.min(overlap, size - 2);

  const chunks = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    const step = Math.max(1, size - safeOverlap);
    const out: { start: number; words: string[]; overlapCount: number }[] = [];
    for (let i = 0; i < words.length; i += step) {
      const slice = words.slice(i, i + size);
      out.push({ start: i, words: slice, overlapCount: i === 0 ? 0 : Math.min(safeOverlap, slice.length) });
      if (i + size >= words.length) break;
    }
    return out;
  }, [text, size, safeOverlap]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label htmlFor="chunk-size" className="font-medium text-ink-muted">
              Chunk size
            </label>
            <span className="font-mono font-semibold text-ink">{size} words</span>
          </div>
          <input
            id="chunk-size"
            type="range"
            min={8}
            max={40}
            step={2}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-full accent-orange-500"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label htmlFor="chunk-overlap" className="font-medium text-ink-muted">
              Overlap
            </label>
            <span className="font-mono font-semibold text-ink">{safeOverlap} words</span>
          </div>
          <input
            id="chunk-overlap"
            type="range"
            min={0}
            max={Math.min(16, size - 2)}
            step={1}
            value={safeOverlap}
            onChange={(e) => setOverlap(Number(e.target.value))}
            className="w-full accent-orange-500"
          />
        </div>
      </div>

      <textarea
        aria-label="Sample document to chunk"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs leading-relaxed text-ink focus:border-orange-500 focus:outline-none"
      />

      <div className="space-y-2">
        <p className="text-[11px] font-medium text-ink-subtle">
          {chunks.length} chunks generated · highlighted words overlap with previous chunk
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {chunks.map((c, idx) => (
            <div
              key={`${c.start}-${idx}`}
              className="rounded-lg border border-line bg-surface p-3 text-xs leading-relaxed text-ink-muted"
            >
              <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                Chunk {idx + 1} ({c.words.length}w)
              </div>
              <p>
                {c.overlapCount > 0 && (
                  <mark className="rounded bg-orange-100 px-0.5 text-orange-900 dark:bg-orange-900/60 dark:text-orange-100">
                    {c.words.slice(0, c.overlapCount).join(" ")}
                  </mark>
                )}
                {c.overlapCount > 0 ? " " : ""}
                {c.words.slice(c.overlapCount).join(" ")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PromptCachingLab() {
  const [prefix, setPrefix] = useState(12000);
  const [tail, setTail] = useState(1200);
  const [callsPerDay, setCallsPerDay] = useState(5000);
  const [discount, setDiscount] = useState(75);
  const pricePerMillion = 3.0; // Illustrative $3 / 1M input tokens

  const stats = useMemo(() => {
    const monthlyUncached = ((prefix + tail) * callsPerDay * 30) / 1_000_000;
    const costUncached = monthlyUncached * pricePerMillion;
    const cachedPrefixCost =
      ((prefix * callsPerDay * 30) / 1_000_000) *
      pricePerMillion *
      (1 - discount / 100);
    const tailCost = ((tail * callsPerDay * 30) / 1_000_000) * pricePerMillion;
    const costCached = cachedPrefixCost + tailCost;
    const saved = costUncached - costCached;
    const savedPct = costUncached > 0 ? (saved / costUncached) * 100 : 0;
    return { costUncached, costCached, saved, savedPct };
  }, [prefix, tail, callsPerDay, discount]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label htmlFor="pc-prefix" className="text-ink-muted">Static prefix tokens</label>
            <span className="font-mono font-semibold text-ink">{prefix.toLocaleString()}</span>
          </div>
          <input
            id="pc-prefix"
            type="range"
            min={1000}
            max={40000}
            step={1000}
            value={prefix}
            onChange={(e) => setPrefix(Number(e.target.value))}
            className="w-full accent-cyan-600"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label htmlFor="pc-tail" className="text-ink-muted">Dynamic tail tokens</label>
            <span className="font-mono font-semibold text-ink">{tail.toLocaleString()}</span>
          </div>
          <input
            id="pc-tail"
            type="range"
            min={200}
            max={8000}
            step={200}
            value={tail}
            onChange={(e) => setTail(Number(e.target.value))}
            className="w-full accent-cyan-600"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label htmlFor="pc-calls" className="text-ink-muted">Requests / day</label>
            <span className="font-mono font-semibold text-ink">{callsPerDay.toLocaleString()}</span>
          </div>
          <input
            id="pc-calls"
            type="range"
            min={500}
            max={50000}
            step={500}
            value={callsPerDay}
            onChange={(e) => setCallsPerDay(Number(e.target.value))}
            className="w-full accent-cyan-600"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <label htmlFor="pc-disc" className="text-ink-muted">Cache discount</label>
            <span className="font-mono font-semibold text-ink">{discount}%</span>
          </div>
          <input
            id="pc-disc"
            type="range"
            min={50}
            max={90}
            step={5}
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value))}
            className="w-full accent-cyan-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-line bg-surface p-3">
          <p className="font-mono text-lg font-bold text-ink">
            ${stats.costUncached.toFixed(0)}
          </p>
          <p className="text-[11px] text-ink-subtle">Uncached / mo</p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-3">
          <p className="font-mono text-lg font-bold text-cyan-600 dark:text-cyan-400">
            ${stats.costCached.toFixed(0)}
          </p>
          <p className="text-[11px] text-ink-subtle">Cached / mo</p>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900 dark:bg-emerald-950/35">
          <p className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300">
            {stats.savedPct.toFixed(0)}%
          </p>
          <p className="text-[11px] text-emerald-800/80 dark:text-emerald-200/80">
            Saved (${stats.saved.toFixed(0)})
          </p>
        </div>
      </div>
      <p className="text-[11px] text-ink-subtle">
        Illustrative $3 / 1M input tokens · assumes warm cache hits on the unchanged prefix.
      </p>
    </div>
  );
}

const LAB_TITLES: Record<string, string> = {
  tokens: "Try it: Live Token Splitter",
  temperature: "Try it: Softmax Temperature Slider",
  chunking: "Try it: Chunk & Overlap Playground",
  "prompt-caching": "Try it: Prompt Cache Savings Calculator",
};

export function TermMiniLab({ slug }: { slug: string }) {
  const title = LAB_TITLES[slug];
  if (!title) return null;

  return (
    <section
      aria-labelledby={`lab-heading-${slug}`}
      className="rounded-xl border border-line bg-surface-card p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2">
        <FlaskConical className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        <h2 id={`lab-heading-${slug}`} className="text-base font-semibold text-ink">
          {title}
        </h2>
      </div>
      {slug === "tokens" && <TokenLab />}
      {slug === "temperature" && <TemperatureLab />}
      {slug === "chunking" && <ChunkingLab />}
      {slug === "prompt-caching" && <PromptCachingLab />}
    </section>
  );
}
