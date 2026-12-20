import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { QuizzesHub } from "@/components/QuizzesHub";
import { terms } from "@/data/terms";

export const metadata: Metadata = {
  title: "Quizzes",
  description: `Practice all ${terms.length} AI engineering concept quizzes with category filters, shuffle, instant grading, and live accuracy tracking.`,
};

export default function QuizzesPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Breadcrumbs items={[{ label: "Quizzes" }]} />

      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          AI engineering quizzes
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
          Test yourself across all {terms.length} concepts in one place. Filter by category, shuffle questions, and track accuracy.
        </p>
      </header>

      <QuizzesHub />
    </div>
  );
}
