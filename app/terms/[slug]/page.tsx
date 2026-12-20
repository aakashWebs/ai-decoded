import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Lightbulb } from "lucide-react";
import { getCategoryBySlug } from "@/data/categories";
import { getAdjacentTerms, getTermBySlug, terms } from "@/data/terms";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DiagramLegend, DiagramSVG } from "@/components/DiagramSVG";
import { CodeBlock } from "@/components/CodeBlock";
import { QuizBox } from "@/components/QuizBox";
import { InlineText } from "@/components/InlineText";
import { TermMiniLab } from "@/components/TermMiniLab";

const DIAGRAM_KINDS = [
  "How it works",
  "Step-by-step sequence",
  "Comparison",
] as const;

export function generateStaticParams() {
  return terms.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const term = getTermBySlug(slug);
  if (!term) return { title: "Term not found" };
  return {
    title: term.name,
    description: term.shortDefinition,
  };
}

export default async function TermDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const term = getTermBySlug(slug);
  if (!term) notFound();

  const category = getCategoryBySlug(term.category);
  const { prev, next, prevCrossCategory, nextCrossCategory } = getAdjacentTerms(term);
  const prevCategory = prev ? getCategoryBySlug(prev.category) : undefined;
  const nextCategory = next ? getCategoryBySlug(next.category) : undefined;
  const relatedTerms = term.related
    .map((r) => getTermBySlug(r))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <article className="mx-auto max-w-4xl space-y-10">
      <div>
        <Breadcrumbs
          items={[
            ...(category ? [{ label: category.name, href: `/${category.slug}` }] : []),
            { label: term.name },
          ]}
        />

        <header className="space-y-4">
          {category && (
            <Link
              href={`/${category.slug}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-medium transition-opacity hover:opacity-85 ${category.badgeClass}`}
            >
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${category.accentDot}`} />
              {category.name}
            </Link>
          )}
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {term.name}
          </h1>
          <p className="text-lg leading-relaxed text-ink-muted">
            {term.shortDefinition}
          </p>
        </header>
      </div>

      {/* Analogy */}
      <aside
        aria-label="Everyday analogy"
        className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm leading-relaxed text-blue-950 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100"
      >
        <Lightbulb
          className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400"
          aria-hidden="true"
        />
        <div>
          <span className="font-semibold">Analogy: </span>
          <InlineText text={term.analogy} />
        </div>
      </aside>

      {/* Explanation */}
      <section aria-labelledby="explanation-heading" className="space-y-3">
        <h2 id="explanation-heading" className="text-xl font-semibold tracking-tight text-ink">
          How it works in practice
        </h2>
        <p className="text-base leading-7 text-ink-muted">
          <InlineText text={term.explanation} />
        </p>
      </section>

      {/* Three Diagrams */}
      <section aria-labelledby="diagrams-heading" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="diagrams-heading" className="text-xl font-semibold tracking-tight text-ink">
            Visual diagrams
          </h2>
          <DiagramLegend />
        </div>

        <div className="space-y-6">
          {term.diagrams.map((diag, idx) => (
            <DiagramSVG
              key={`${term.slug}-diag-${idx}`}
              index={idx}
              kindLabel={DIAGRAM_KINDS[idx]}
              title={diag.title}
              alt={diag.alt}
              svg={diag.svg}
            />
          ))}
        </div>
      </section>

      {/* Optional Interactive Mini-Lab */}
      <TermMiniLab slug={term.slug} />

      {/* Optional Code Example */}
      {term.codeExample && (
        <section aria-labelledby="code-heading" className="space-y-3">
          <h2 id="code-heading" className="text-xl font-semibold tracking-tight text-ink">
            Minimal code example
          </h2>
          <CodeBlock language={term.codeExample.language} code={term.codeExample.code} />
        </section>
      )}

      {/* Quiz */}
      <QuizBox slug={term.slug} quiz={term.quiz} />

      {/* Related Terms */}
      {relatedTerms.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-3">
          <h2 id="related-heading" className="text-lg font-semibold tracking-tight text-ink">
            Related terms
          </h2>
          <div className="flex flex-wrap gap-2">
            {relatedTerms.map((rel) => (
              <Link
                key={rel.slug}
                href={`/terms/${rel.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-card px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
              >
                {rel.name}
                <ArrowRight className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Prev / Next navigation (bridges across categories at boundaries) */}
      <nav
        aria-label="Previous and next terms"
        className="grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
      >
        {prev ? (
          <Link
            href={`/terms/${prev.slug}`}
            className="flex items-center gap-3 rounded-xl border border-line bg-surface-card p-4 transition-colors hover:border-line-strong"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
            <div className="min-w-0">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                {prevCrossCategory
                  ? `Prev category · ${prevCategory?.shortName}`
                  : `Previous in ${category?.shortName}`}
              </span>
              <span className="block truncate text-sm font-semibold text-ink">
                {prev.name}
              </span>
            </div>
          </Link>
        ) : (
          <div />
        )}
        {next && (
          <Link
            href={`/terms/${next.slug}`}
            className="flex items-center justify-end gap-3 rounded-xl border border-line bg-surface-card p-4 text-right transition-colors hover:border-line-strong"
          >
            <div className="min-w-0">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
                {nextCrossCategory
                  ? `Next category · ${nextCategory?.shortName}`
                  : `Next in ${category?.shortName}`}
              </span>
              <span className="block truncate text-sm font-semibold text-ink">
                {next.name}
              </span>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </article>
  );
}
