import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { StackWizard } from "@/components/StackWizard";

export const metadata: Metadata = {
  title: "Build My AI Stack",
  description:
    "Interactive AI architecture wizard: toggle system requirements to generate a clickable SVG diagram, concept stack, and production checklist.",
};

export default function StackPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Breadcrumbs items={[{ label: "Stack Wizard" }]} />

      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Build my AI stack
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">
          Toggle your constraints to generate a tailored architecture diagram, linked concept list, and RFC-ready engineering checklist.
        </p>
      </header>

      <StackWizard />
    </div>
  );
}
