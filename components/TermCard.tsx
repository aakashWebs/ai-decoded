import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Term } from "@/data/terms";
import { getCategoryBySlug } from "@/data/categories";

interface TermCardProps {
  term: Term;
  showCategory?: boolean;
}

export function TermCard({ term, showCategory = false }: TermCardProps) {
  const category = getCategoryBySlug(term.category);

  return (
    <Link
      href={`/terms/${term.slug}`}
      className="group flex h-full flex-col justify-between rounded-xl border border-line bg-surface-card p-5 transition-all hover:border-line-strong hover:shadow-sm"
    >
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold tracking-tight text-ink group-hover:text-blue-600 dark:group-hover:text-blue-400">
            {term.name}
          </h3>
          {showCategory && category && (
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${category.badgeClass}`}
            >
              {category.shortName}
            </span>
          )}
        </div>
        <p className="text-sm leading-relaxed text-ink-muted">{term.shortDefinition}</p>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs font-medium text-ink-subtle">
        <span>3 diagrams · Quiz</span>
        <span className="inline-flex items-center gap-1 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink">
          Read
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
