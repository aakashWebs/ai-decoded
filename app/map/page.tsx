import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConceptMap } from "@/components/ConceptMap";
import { categories } from "@/data/categories";
import { terms } from "@/data/terms";

export const metadata: Metadata = {
  title: "Concept Map",
  description:
    "Interactive AI engineering dependency map linking all terms across categories. Click any node to trace relationships and quiz progress.",
};

export default function MapPage() {
  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <Breadcrumbs items={[{ label: "Concept Map" }]} />

      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Interactive concept map
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
          Explore how all {terms.length} terms connect across {categories.length} categories. Hover or click any node to light up its neighbors.
        </p>
      </header>

      <ConceptMap />
    </div>
  );
}
