import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { categories, getCategoryBySlug } from "@/data/categories";
import { getTermsByCategory } from "@/data/terms";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TermCard } from "@/components/TermCard";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return { title: "Category not found" };
  return {
    title: cat.name,
    description: cat.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const catTerms = getTermsByCategory(cat.slug);
  const idx = categories.findIndex((c) => c.slug === cat.slug);
  const prevCat = idx > 0 ? categories[idx - 1] : null;
  const nextCat = idx >= 0 && idx < categories.length - 1 ? categories[idx + 1] : null;

  return (
    <div className="mx-auto max-w-5xl">
      <Breadcrumbs items={[{ label: cat.name }]} />

      <header className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium ${cat.badgeClass}`}
          >
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${cat.accentDot}`} />
            Category {cat.order} of {categories.length}
          </span>
          <span className="font-mono text-xs text-ink-subtle">
            {catTerms.length} terms · {catTerms.length * 3} diagrams
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {cat.name}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
          {cat.description}
        </p>
      </header>

      <section aria-label={`${cat.name} terms`} className="grid gap-4 sm:grid-cols-2">
        {catTerms.map((term) => (
          <TermCard key={term.slug} term={term} />
        ))}
      </section>

      <nav
        aria-label="Category pagination"
        className="mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
      >
        {prevCat ? (
          <Link
            href={`/${prevCat.slug}`}
            className="flex items-center gap-3 rounded-xl border border-line bg-surface-card p-4 transition-colors hover:border-line-strong"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                Previous category
              </span>
              <span className="text-sm font-semibold text-ink">{prevCat.name}</span>
            </div>
          </Link>
        ) : (
          <div />
        )}
        {nextCat && (
          <Link
            href={`/${nextCat.slug}`}
            className="flex items-center justify-end gap-3 rounded-xl border border-line bg-surface-card p-4 text-right transition-colors hover:border-line-strong"
          >
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                Next category
              </span>
              <span className="text-sm font-semibold text-ink">{nextCat.name}</span>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
