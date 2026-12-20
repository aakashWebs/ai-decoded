"use client";

import React, { Suspense, useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { categories, type CategorySlug } from "@/data/categories";
import { terms } from "@/data/terms";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SearchBar } from "@/components/SearchBar";
import { TermCard } from "@/components/TermCard";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialParam);
  const [activeCategory, setActiveCategory] = useState<CategorySlug | "all">("all");

  useEffect(() => {
    setQuery(initialParam);
  }, [initialParam]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    const trimmed = val.trim();
    const target = trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search";
    router.replace(target, { scroll: false });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return terms.filter((t) => {
      if (activeCategory !== "all" && t.category !== activeCategory) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortDefinition.toLowerCase().includes(q) ||
        t.analogy.toLowerCase().includes(q) ||
        t.explanation.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Breadcrumbs items={[{ label: "Search" }]} />

      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink">Search terms</h1>
        <p className="text-sm text-ink-muted">
          Instant client-side filtering across all {terms.length} AI terms by name, definition, analogy, or explanation.
        </p>
      </header>

      <div className="space-y-4">
        <SearchBar
          initialQuery={query}
          onQueryChange={handleQueryChange}
          showDropdown={false}
          placeholder="Try 'tokens', 'vector', 'MCP', 'retry'..."
        />

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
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
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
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
      </div>

      <p className="text-xs font-medium text-ink-subtle" aria-live="polite">
        Showing {filtered.length} of {terms.length} terms
        {query.trim() ? ` for "${query.trim()}"` : ""}
      </p>

      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((term) => (
            <TermCard key={term.slug} term={term} showCategory />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line-strong bg-surface-card p-10 text-center">
          <p className="text-sm font-medium text-ink">No matching terms found</p>
          <p className="mt-1 text-xs text-ink-muted">
            Try a shorter keyword or switch the category filter back to All.
          </p>
          <button
            type="button"
            onClick={() => {
              handleQueryChange("");
              setActiveCategory("all");
            }}
            className="mt-4 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl py-10 text-sm text-ink-muted">
          Loading search...
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
