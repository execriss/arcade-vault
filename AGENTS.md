<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# Agent rules — Arcade Vault

## OpenCode

- Local plugins live in `.opencode/plugins/` (plural). They are auto-loaded by OpenCode.
- `opencode.json` must remain minimal. Do **not** add a top-level `plugins` key; it is unrecognized and will break OpenCode startup.
- Current plugin: `sound-notification.ts` plays `d:\archivos de programas\kOh5UdeZSea3BrXsNmYo_claudecode-finished.mp3` on `session.idle` and `session.created`.
- **Agents** live in `.opencode/agents/<name>.md`:
  - `game-planner` — Evalúa ideas de juegos y decide si encajan en la plataforma (criterios: diversidad de categorías, factibilidad canvas 2D, reconocimiento clásico).
  - `game-jam` — Recibe un tema, inventa un juego y genera 2+ specs completos en `specs/game-jam/<game-id>/` sin supervisión. No implementa código.

## Git

- `master` is protected and does not accept direct pushes. Create a feature branch for every change.
- Do **not** run `git commit`, `git push`, `git reset`, `git rebase` or any other git mutation unless the user explicitly asks for it.
- Ask for confirmation before every git mutation.

## Supabase MCP

- MCP server config is in `.mcp.json` pointing to the project `hqazqbqjobccvrftweef`.
- Use it for read-only introspection: tables, RLS, policies, advisors, migrations, extensions.
- Never execute SQL that mutates state (INSERT, UPDATE, DELETE, ALTER, DROP, CREATE) via the MCP unless explicitly requested.

## Project conventions

- **App Router only** — no `pages/` directory.
- **Server Components by default**; add `"use client"` only for interactivity.
- **Game catalog fallback**: when Supabase has no games, use `LOCAL_GAMES` from `app/data/games.ts` so the UI never stays empty.
- **Mobile gamepad**: `components/MobileGamepad.tsx` is read-only for mobile ports. Wire it in the play-page only.
- **Skins**: canonical skins are `classic`, `retro`, `neon`. Use `TetrisGame.tsx` as the reference pattern for `Skin`, `SKINS`, `skinKey` and `skinRef`.
- **Performance**: apply the 7 patterns from spec 12 when optimizing a game.
- **Security baseline**:
  - RLS enabled on `public.games` and `public.scores`.
  - `games` SELECT policy open to public; no INSERT/UPDATE/DELETE policies.
  - `scores` SELECT open; INSERT only for authenticated users with `user_id = auth.uid()`.
  - Security headers set in `next.config.ts`.
  - `proxy.ts` redirects authenticated users away from `/auth`.
  - Password regex in `app/auth/page.tsx` enforced before `signUp`.
