# AI Decoded

Visual AI engineering reference for software engineers built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

- **37 terms** across **8 categories**
- **111 inline SVG diagrams** (3 per term: how it works, step-by-step sequence, comparison)
- **Step-through sequence player** on every `(b)` diagram
- **Interactive AI Stack Wizard** (`/stack`) with clickable SVG architecture + RFC Markdown export
- **Instant client-side search** (`/search`) with shareable `?q=` links + category filters
- **Light & dark mode** + **collapsible sidebar & categories** + **quiz progress** (persisted in `localStorage`)

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` — start dev server
- `npm run build` — production static build
- `npx tsc --noEmit` — TypeScript strict check
- `npx eslint app components data` — lint check

## Project structure

- `app/` — layout, home, `/[category]`, `/terms/[slug]`, `/search`, `/stack`, `sitemap.ts`, `robots.ts`
- `components/` — `Sidebar`, `SiteShell`, `DiagramSVG`, `StackWizard`, `CodeBlock`, `QuizBox`, `InlineText`, `SearchBar`, `TermCard`, `Breadcrumbs`, `ThemeToggle`, `ProgressProvider`
- `data/` — `categories.ts`, `terms.ts`
- `public/` — `favicon.svg`

## Links

- GitHub: [github.com/aakashWebs/ai-decoded](https://github.com/aakashWebs/ai-decoded)
- LinkedIn: [linkedin.com/in/aakash-yadav-845a29261](https://www.linkedin.com/in/aakash-yadav-845a29261/)

## Deploy to Vercel

1. Push this repo to GitHub, GitLab, or Bitbucket
2. Import it at [vercel.com/new](https://vercel.com/new)
3. Keep Next.js defaults (`npm run build`, output `.next`)
4. Optionally set `NEXT_PUBLIC_SITE_URL` for `sitemap.xml` / `robots.txt`
5. Click **Deploy**
