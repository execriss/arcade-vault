# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault — online arcade platform where users play classic canvas games and compete for points on per-game leaderboards. Uses **Spec Driven Design** via the `/spec`, `/spec-impl` and `/spec-impl-game` skills (see `skills-lock.json` and `.claude/skills/`).

## Stack

- **Next.js 16.2.6** with App Router — read `node_modules/next/dist/docs/` before writing Next.js code; APIs differ from training data
- **React 19.2.4**
- **Tailwind CSS v4** (PostCSS plugin via `@tailwindcss/postcss`)
- **TypeScript**
- **Supabase** (`@supabase/ssr`, `@supabase/supabase-js`) — auth + scores persistence
- **Resend** — contact form email delivery

No test runner configured.

## Agent IDE configuration

- **Claude Code**: post-write hook runs `.claude/hooks/format-and-lint.sh` (Prettier + ESLint). Enabled plugins: `security-guidance`, `superpowers`. See `.claude/settings.json`.
- **OpenCode**: local plugins live in `.opencode/plugins/` and are auto-loaded. `opencode.json` must remain minimal (only `$schema`); do **not** add a top-level `plugins` key. Current plugin: `sound-notification.ts` plays a notification MP3 on `session.idle` / `session.created`.
- **MCP**: Supabase MCP server configured in `.mcp.json` for DB introspection and security audits.

## Skills

- `/frontend-design` — use for UI design.
- `/spec` and `/spec-impl` — spec-driven design skills in `.agents/skills/`.
- `/spec-impl-game` — local variant in `.agents/skills/spec-impl-game/` for game specs; follows Phases 1–4 of `/spec-impl` and then chains `@skin-designer` and `@mobile-porter`.
- `/add-game` — local skill in `.claude/skills/add-game/` to generate a game spec from a reference folder or description. Produces `specs/NN-<slug>-game.md`.

## Agents

- **`game-planner`** — suggests the next game to implement. Detail: `.claude/agents/game-planner.md`.
- **`game-jam`** — given a theme, generates ≥2 specs in `specs/game-jam/<game-id>/`. Detail: `.claude/agents/game-jam.md`.
- **`skin-designer`** — applies canonical skins (`classic`, `retro`, `neon`) to a game. Detail: `.claude/agents/skin-designer.md`.
- **`mobile-porter`** — adds touch controls via `MobileGamepad` without touching the canvas component. Detail: `.claude/agents/mobile-porter.md`.
- **`game-performance-booster`** — audits and fixes the 7 performance patterns from spec 12. Detail: `.claude/agents/game-performance-booster.md`.
- **`security-auditor`** — read-only security audit of Supabase RLS/policies and Next.js headers/proxy/secrets. Detail: `.claude/agents/security-auditor.md`.

## Architecture

App Router exclusively — no `pages/` directory.

### Routes (`app/`)

- `layout.tsx` — root layout (fonts, global CSS, `UserProvider`, `Nav`)
- `page.tsx` — home / landing
- `about/page.tsx` — about (English)
- `acerca/page.tsx` — about (Spanish)
- `api/contact/route.ts` — Resend-backed contact endpoint
- `actions/sendContactEmail.ts` — server action wrapper for contact email
- `auth/page.tsx` — Supabase auth page
- `auth/callback/route.ts` — OAuth callback
- `auth/reset-password/page.tsx` — password reset flow
- `games/page.tsx` — games index (`GamesGrid.tsx`)
- `games/[id]/page.tsx` — dynamic game detail
- `games/[id]/play/page.tsx` — dynamic play route
- `games/<name>/play/page.tsx` — concrete play pages for implemented games: `arkanoid`, `asteroids`, `frogger`, `snake`, `tetris`
- `hall-of-fame/page.tsx` — leaderboard
- `context/UserContext.tsx` — client-side auth user context
- `data/games.ts` — local fallback catalog when Supabase returns no rows
- `RevealObserver.tsx` — scroll-reveal animations

### Shared code

- `components/Nav.tsx` — top navigation
- `components/MobileGamepad.tsx` + `MobileGamepad.module.css` — reusable touch gamepad
- `components/games/` — canvas game implementations (`ArkanoidGame`, `AsteroidsGame`, `FroggerGame`, `SnakeGame`, `TetrisGame`)
- `lib/supabase/` — `client.ts` (browser), `server.ts` (RSC/route handlers), `types.ts` (`GameRow`, `ScoreRow`)
- `public/` — sprite sheets, audio, favicon
- `proxy.ts` — middleware that redirects authenticated users away from `/auth`

### Specs

`specs/` holds the spec-driven design history, plus `specs/game-jam/` for thematic jams. Recent specs:

- `01-mvp-visual-screens.md`
- `02-home-landing.md`
- `03-acerca-contacto-resend.md`
- `04-supabase-integration.md`
- `05-asteroids-game.md`
- `06-games-table-leaderboard-supabase.md`
- `07-tetris-game.md`
- `08-arkanoid-game.md`
- `09-snake-game.md`
- `10-mobile-touch-controls.md`
- `11-mobile-gamepad-neon-skin.md`
- `12-frogger-performance.md`
- `13-supabase-auth.md`
- `14-security-rls-password-headers.md`
- `15-auth-hardening.md`

## Conventions

- Server Components by default; add `"use client"` only when needed (game canvases, auth context, interactive forms).
- New routes: folder under `app/` with `page.tsx`.
- Shared UI in `components/`; game logic colocated in `components/games/<Game>.tsx`.
- Supabase: import from `lib/supabase/server` in RSC / route handlers, `lib/supabase/client` in client components.
- New games follow the existing pattern: spec in `specs/`, canvas component in `components/games/`, route under `app/games/<name>/`, score writes through `lib/supabase`.
- **Games catalog fallback**: `app/data/games.ts` exports `LOCAL_GAMES`. Pages `/`, `/games`, `/games/[id]` and `/hall-of-fame` fall back to this list when the Supabase `games` table is empty, missing or unreachable.
- **Do not modify** `components/MobileGamepad.tsx` or `components/MobileGamepad.module.css` when porting a game to mobile; only wire it in the play-page.
- **Performance pattern** for games: module-level array constants, skip `draw()` on pause, bounded timers with modulo, precomputed O(1) lookups, `React.memo`, HUD refs + direct DOM updates, neon sprite cache when applicable. See spec 12.
- **Security**: RLS enabled on `games` and `scores`; `games` read-only to public; `scores` insert restricted to authenticated users with `user_id = auth.uid()`. Security headers in `next.config.ts`. See specs 13–15 and `.claude/agents/security-auditor.md`.
