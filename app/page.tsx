import Link from "next/link";
import { ArrowRight, BookOpen, Layers, Network, Search, Sparkles } from "lucide-react";
import { categories } from "@/data/categories";
import { getTermsByCategory, terms } from "@/data/terms";
import { DiagramLegend } from "@/components/DiagramSVG";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12">
      {/* Hero */}
      <section className="hero-grid relative overflow-hidden rounded-2xl border border-line bg-surface-card p-6 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-muted">
            <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>{terms.length} terms · {terms.length * 3} SVG diagrams · {categories.length} categories</span>
          </div>
          <h1 className="text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
            AI concepts, decoded for software engineers.
          </h1>
          <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
            Plain-language explanations, everyday analogies, and three visual diagrams for every term: how it works, step-by-step sequence, and a side-by-side comparison.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/stack"
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-surface transition-opacity hover:opacity-90"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Build my AI stack
            </Link>
            <Link
              href="/map"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
            >
              <Network className="h-4 w-4" aria-hidden="true" />
              Concept map
            </Link>
            <Link
              href="/terms/tokens"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
            >
              Start with Tokens
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search
            </Link>
          </div>
        </div>
      </section>

      {/* Intro + Color Legend */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface-card p-5">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
            <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>Built for builders</span>
          </div>
          <p className="text-sm leading-relaxed text-ink-muted">
            No academic fluff. Every entry keeps jargon defined before use, stays under 150 words, includes runnable Python or TypeScript snippets, and ends with a quick check quiz.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface-card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
            <Layers className="h-4 w-4 text-purple-600 dark:text-purple-400" aria-hidden="true" />
            <span>Consistent diagram legend</span>
          </div>
          <DiagramLegend />
        </div>
      </section>

      {/* Categories Grid */}
      <section aria-labelledby="categories-heading">
        <div className="mb-5 flex items-baseline justify-between gap-2">
          <h2 id="categories-heading" className="text-xl font-bold tracking-tight text-ink">
            Explore by category
          </h2>
          <span className="text-xs font-medium text-ink-subtle">
            {categories.length} tracks
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {categories.map((cat) => {
            const catTerms = getTermsByCategory(cat.slug);
            return (
              <article
                key={cat.slug}
                className="flex flex-col justify-between rounded-xl border border-line bg-surface-card p-6 transition-all hover:border-line-strong hover:shadow-sm"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <Link
                      href={`/${cat.slug}`}
                      className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-ink hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${cat.accentDot}`}
                      />
                      {cat.name}
                    </Link>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${cat.badgeClass}`}
                    >
                      {catTerms.length} terms
                    </span>
                  </div>
                  <p className="mb-4 text-sm leading-relaxed text-ink-muted">
                    {cat.description}
                  </p>
                  <ul className="mb-5 flex flex-wrap gap-1.5">
                    {catTerms.map((t) => (
                      <li key={t.slug}>
                        <Link
                          href={`/terms/${t.slug}`}
                          className="inline-block rounded-md border border-line bg-surface px-2 py-0.5 text-xs text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                        >
                          {t.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/${cat.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Open {cat.name}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
