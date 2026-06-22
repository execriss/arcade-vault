<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Stack

- **Next.js 16.2.9** (App Router), **React 19.2.4**, **TypeScript 5** (strict), **Tailwind CSS v4**
- ESLint v9 flat config (`eslint.config.mjs`), no test runner yet

## Key breaking changes (Next.js 16)

- `params`, `searchParams`, `cookies`, `headers`, `draftMode` are **async** — must `await` them
- `revalidateTag(tag)` → `revalidateTag(tag, 'max')` (second arg required); use `updateTag` for read-your-writes in Server Actions
- `middleware.ts` deprecated → rename to `proxy.ts`; export function `proxy` not `middleware`
- `next lint` removed; run `npm run lint` which calls `eslint` directly
- `serverRuntimeConfig` / `publicRuntimeConfig` removed — use env vars
- `images.domains` deprecated → use `images.remotePatterns`
- `cacheLife` / `cacheTag` are stable (drop `unstable_` prefix)
- Parallel route slots require explicit `default.js`
- Turbopack is default for dev and build (no `--turbopack` flag needed)
- `experimental_ppr` removed → use `cacheComponents: true` in config
- `next/legacy/image`, AMP, runtime config — all removed

## Tailwind CSS v4

- CSS entry is `@import "tailwindcss"` (NOT `@tailwind base/components/utilities`)
- Theme customization uses `@theme inline { }` blocks in CSS
- No `tailwind.config.js` — config is CSS-first
- Uses `@tailwindcss/postcss` PostCSS plugin

## Skills

Usa siempre /frontend-design cuando requieras diseñar interfaces de usuario

## Commands

```bash
npm run dev        # next dev (Turbopack by default)
npm run build      # next build (Turbopack by default)
npm run lint       # eslint (flat config)
```

No typecheck script defined. Run `npx tsc --noEmit` manually if needed.

## Architecture

- `app/` — App Router entry point (`layout.tsx`, `page.tsx`, `globals.css`)
- `@/*` path alias → project root `./*` (NOT `./src/*`)
- `CLAUDE.md` delegates to `AGENTS.md` via `@AGENTS.md`

## Playwright (MCP)

- Toda screenshot tomada con el MCP de Playwright debe guardarse dentro de `.playwright-screenshots/`. Pasa siempre el parámetro `filename` con una ruta relativa a ese directorio (p. ej. `.playwright-screenshots/biblioteca-desktop.png`).

## Workflow

Spec-driven development using `/spec` and `/spec-impl` conventions from `Klerith/fernando-skills`.
