export type CategorySlug =
  | "foundations"
  | "retrieval"
  | "agents"
  | "protocols-and-extensions"
  | "frameworks"
  | "inference-and-production"
  | "observability-and-evals"
  | "safety-and-security";

export interface Category {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  badgeClass: string;
  accentDot: string;
  order: number;
}

export const categories: Category[] = [
  {
    slug: "foundations",
    name: "Foundations",
    shortName: "Foundations",
    description:
      "Core building blocks of large language models: tokens, structured outputs, reasoning models, prompts, and why models hallucinate.",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    accentDot: "bg-blue-500",
    order: 1,
  },
  {
    slug: "retrieval",
    name: "Retrieval",
    shortName: "Retrieval",
    description:
      "Connect models to private, current knowledge using embeddings, chunking, vector databases, and RAG pipelines.",
    badgeClass:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800",
    accentDot: "bg-orange-500",
    order: 2,
  },
  {
    slug: "agents",
    name: "Agents",
    shortName: "Agents",
    description:
      "Build reliable autonomous systems with tool calling, context engineering, agent harnesses, sandboxing, human approvals, and orchestration.",
    badgeClass:
      "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
    accentDot: "bg-purple-500",
    order: 3,
  },
  {
    slug: "protocols-and-extensions",
    name: "Protocols and extensions",
    shortName: "Protocols",
    description:
      "Standardize how AI apps connect to docs, tools, remote agents, reusable skills, plugins, and guardrails.",
    badgeClass:
      "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/60 dark:text-green-300 dark:border-green-800",
    accentDot: "bg-green-500",
    order: 4,
  },
  {
    slug: "frameworks",
    name: "Frameworks",
    shortName: "Frameworks",
    description:
      "Compare popular orchestration libraries for chaining prompts, stateful agent graphs, and role-based teams.",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700",
    accentDot: "bg-slate-500",
    order: 5,
  },
  {
    slug: "inference-and-production",
    name: "Inference & Production",
    shortName: "Production",
    description:
      "Run LLM workloads faster and cheaper in production with prompt caching and runtime optimization patterns.",
    badgeClass:
      "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800",
    accentDot: "bg-cyan-500",
    order: 6,
  },
  {
    slug: "observability-and-evals",
    name: "Observability & Evaluation",
    shortName: "Observability",
    description:
      "Measure quality, catch regressions in CI, and trace non-deterministic LLM and agent runs end to end.",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    accentDot: "bg-amber-500",
    order: 7,
  },
  {
    slug: "safety-and-security",
    name: "Safety & Security",
    shortName: "Security",
    description:
      "Defend AI applications and tool-using agents against prompt injection, data leaks, and unauthorized actions.",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    accentDot: "bg-rose-500",
    order: 8,
  },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export const DIAGRAM_LEGEND = [
  {
    key: "llm",
    label: "LLM",
    swatchClass: "bg-blue-200 border-blue-600 dark:bg-blue-900 dark:border-blue-400",
  },
  {
    key: "tool",
    label: "Tools",
    swatchClass: "bg-green-200 border-green-600 dark:bg-green-900 dark:border-green-400",
  },
  {
    key: "store",
    label: "Data stores",
    swatchClass: "bg-orange-200 border-orange-600 dark:bg-orange-900 dark:border-orange-400",
  },
  {
    key: "agent",
    label: "Agents",
    swatchClass: "bg-purple-200 border-purple-600 dark:bg-purple-900 dark:border-purple-400",
  },
  {
    key: "user",
    label: "Users & apps",
    swatchClass: "bg-slate-200 border-slate-500 dark:bg-slate-800 dark:border-slate-400",
  },
] as const;
