"use client";

import React, { useMemo, useRef, useState, useEffect, useId } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { terms } from "@/data/terms";
import { getCategoryBySlug } from "@/data/categories";

interface SearchBarProps {
  placeholder?: string;
  compact?: boolean;
  initialQuery?: string;
  onQueryChange?: (q: string) => void;
  showDropdown?: boolean;
}

export function SearchBar({
  placeholder = "Search AI terms...",
  compact = false,
  initialQuery = "",
  onQueryChange,
  showDropdown = true,
}: SearchBarProps) {
  const router = useRouter();
  const listboxId = useId();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return terms
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.shortDefinition.toLowerCase().includes(q) ||
          t.analogy.toLowerCase().includes(q) ||
          t.explanation.toLowerCase().includes(q) ||
          t.slug.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query]);

  const isListOpen = showDropdown && open && query.trim().length > 0;

  const handleChange = (val: string) => {
    setQuery(val);
    setOpen(true);
    setActiveIndex(-1);
    onQueryChange?.(val);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isListOpen || matches.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? matches.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      const target = matches[activeIndex];
      setOpen(false);
      setActiveIndex(-1);
      router.push(`/terms/${target.slug}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    setActiveIndex(-1);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} role="search" aria-label="Search AI terms">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
          aria-hidden="true"
        />
        <input
          type="search"
          role="combobox"
          aria-expanded={isListOpen}
          aria-controls={isListOpen ? listboxId : undefined}
          aria-activedescendant={
            isListOpen && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
          }
          aria-autocomplete="list"
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => showDropdown && query.trim() && setOpen(true)}
          onKeyDown={handleInputKeyDown}
          placeholder={placeholder}
          aria-label="Search AI terms by name or definition"
          className={`w-full rounded-lg border border-line bg-surface-card pl-9 pr-9 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-blue-500 focus:outline-none ${
            compact ? "h-9" : "h-11"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => handleChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-ink-subtle hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </form>

      {isListOpen && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-line bg-surface-card shadow-lg">
          {matches.length > 0 ? (
            <>
              <ul id={listboxId} role="listbox" aria-label="Instant search results" className="divide-y divide-line">
                {matches.map((term, idx) => {
                  const cat = getCategoryBySlug(term.category);
                  const isActive = idx === activeIndex;
                  return (
                    <li
                      key={term.slug}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={isActive}
                    >
                      <Link
                        href={`/terms/${term.slug}`}
                        onClick={() => {
                          setOpen(false);
                          setActiveIndex(-1);
                        }}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`flex flex-col gap-0.5 px-4 py-2.5 transition-colors ${
                          isActive ? "bg-surface-muted" : "hover:bg-surface-muted"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-ink">{term.name}</span>
                          {cat && (
                            <span className="text-[11px] font-medium text-ink-subtle">
                              {cat.shortName}
                            </span>
                          )}
                        </div>
                        <span className="line-clamp-1 text-xs text-ink-muted">
                          {term.shortDefinition}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link
                href={`/search?q=${encodeURIComponent(query.trim())}`}
                onClick={() => setOpen(false)}
                className="block border-t border-line bg-surface-muted/60 px-4 py-2 text-center text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                See all results for &ldquo;{query.trim()}&rdquo;
              </Link>
            </>
          ) : (
            <div className="px-4 py-3 text-sm text-ink-muted">
              No terms matched &ldquo;{query.trim()}&rdquo;.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
