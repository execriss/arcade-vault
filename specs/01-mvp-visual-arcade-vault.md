# SPEC 01 — MVP visual de Arcade Vault (todas las pantallas)

> **Status:** Implementado  · **Depends on:** — · **Date:** 2026-06-17
> **Objective:** Implementar las 5 pantallas del template (Biblioteca, Detalle, Reproductor, Auth, Salón de la Fama) con navegación, datos mock, estado de usuario vía Context + localStorage, y diseño responsive completo, sin lógica de gameplay real.

## Scope

**In:**

- Navegación App Router con 5 rutas: `/biblioteca`, `/juego/[id]`, `/jugar/[id]`, `/auth`, `/salon`
- Navbar con logo, links activos, contador de créditos (estático), botón de sesión, menú hamburguesa responsive
- Biblioteca con hero, búsqueda por texto, filtro por categorías (TODOS, ARCADE, PUZZLE, SHOOTER, VERSUS), grid de cards con tilt interactivo
- Detalle de juego con cover art CSS, tags, descripción extendida, stats (partidas, mejor puntuación, dificultad), leaderboard de 10 posiciones, botón "JUGAR AHORA"
- Reproductor visual: HUD (jugador, puntuación, vidas, nivel), pantalla CRT con arena decorativa (nave, enemigos, grid), simulación de scoring con `setInterval`, modal de Game Over con guardado de puntuación
- Auth: formulario con tabs Iniciar Sesión / Crear Cuenta, campos usuario/contraseña/email, botón "JUGAR COMO INVITADO", botones sociales (decorativos)
- Salón de la Fama: podium (oro, plata, bronce), tabla de posiciones por juego, fila "TU MEJOR MARCA" si hay usuario logueado
- Footer fijo con texto legal
- UserContext con React Context + localStorage para compartir estado de usuario entre layout y páginas
- Datos mock desde `app/data.ts` (GAMES, CATS, PLAYERS, seededScores)
- Diseño responsive (breakpoints 840px nav, 900px detalle, 720px hall/podium)
- CSS completo del template ya migrado a `globals.css`; ajustes puntuales si hacen falta

**Out of scope (for future specs):**

- Lógica de gameplay real (solo simulación visual de scoring en el reproductor)
- Persistencia real de scores (solo localStorage básico del template)
- Autenticación real con backend (solo nombre local)
- Base de datos — los datos mock se reemplazarán en otro spec
- Animaciones de entrada/salida de ruta (solo fade-in básico del template)
- SEO, metadatos por página, opengraph
- Modo oscuro/claro (siempre retro oscuro)

## Data model

```typescript
// app/data.ts

export type Game = {
  id: string;
  title: string;
  short: string;
  long: string;
  cat: "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
  cover: "cover-bricks" | "cover-tetro" | "cover-snake" | "cover-glot" | "cover-invaders" | "cover-rocas" | "cover-rana" | "cover-duelo";
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string;
};

export const GAMES: Game[] = [ /* 8 juegos del template */ ];

export const CATS = ["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"] as const;

export const PLAYERS: string[] = [ /* 18 nombres del template */ ];

export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string;
};

export function seededScores(seed: number, count?: number): ScoreRow[];

// --- User context (app/user-context.tsx) ---

export type User = { name: string } | null;

type UserContextType = {
  user: User;
  login: (u: User) => void;
  signOut: () => void;
};

// localStorage keys:
//   "av_user"  → JSON.stringify(User | null)
//   "av_scores" → JSON.stringify<Array<{ game: string; score: number; name: string; at: number }>>
```

**Convenciones:**
- `score` y `best` se muestran con `.toLocaleString("es-ES")`
- `seededScores` es determinista: mismo seed → mismos resultados
- Nada se persiste en servidor. Todo localStorage es cliente (`"use client"`)

## Implementation plan

1. Crear archivos base de rutas: `app/biblioteca/page.tsx`, `app/juego/[id]/page.tsx`, `app/jugar/[id]/page.tsx`, `app/auth/page.tsx`, `app/salon/page.tsx` (cada uno con un esqueleto mínimo funcional: `export default function` + div con className).

2. Crear `app/data.ts` con el tipado completo (`Game`, `ScoreRow`) y los datos mock (`GAMES`, `CATS`, `PLAYERS`, `seededScores`). Verificar build.

3. Crear `app/user-context.tsx`: `UserProvider` con React Context, lectura/escritura localStorage, `login`/`signOut`. Envolver `children` en `layout.tsx`. Verificar build.

4. Reemplazar `app/page.tsx` con redirect a `/biblioteca`.

5. Navbar: extraer el JSX del nav actual de `page.tsx` a `app/nav.tsx` (`"use client"`), con links activos vía `next/navigation`, menú hamburguesa responsive, botón de sesión desde UserContext, contador de créditos estático. Incluir en `layout.tsx`.

6. Biblioteca (`app/biblioteca/page.tsx`): hero, búsqueda con filtro por texto, chips de categoría, grid de `GameCard` con tilt hover, datos desde `GAMES`.

7. Detalle (`app/juego/[id]/page.tsx`): usar `params.id` para buscar en `GAMES`, layout 2 columnas (cover art CSS, info extendida, stats, acciones) + sidebar con leaderboard de 10 posiciones vía `seededScores`.

8. Reproductor (`app/jugar/[id]/page.tsx`): HUD con estado local (`score`, `lives`, `level`, `paused`, `over`), simulación scoring `setInterval`, CRT con arena decorativa CSS, modal Game Over con input de iniciales y guardado en localStorage.

9. Auth (`app/auth/page.tsx`): tabs Iniciar Sesión / Crear Cuenta, campos usuario/contraseña/email, botón invitado, botones sociales decorativos, login vía UserContext + redirect a `/biblioteca`.

10. Salón (`app/salon/page.tsx`): podium oro/plata/bronze, tabla con top 12 por juego, tabs de juegos, fila "tu mejor marca" si hay usuario, datos vía `seededScores`.

11. Footer: agregar `<footer>` fijo al `layout.tsx`.

12. Ajustes responsive finales: verificar breakpoints 840px, 900px, 720px con el CSS ya migrado, corregir si algo rompe.

## Acceptance criteria

- [ ] `npm run build` compila sin errores ni warnings
- [ ] Navegar a `/` redirige a `/biblioteca`
- [ ] La navbar muestra links activos correctamente según la ruta actual
- [ ] Menú hamburguesa abre/cierra en viewport <840px
- [ ] Biblioteca: escribir en el search filtra las cards por nombre en tiempo real
- [ ] Biblioteca: los chips de categoría filtran correctamente (TODOS muestra todas)
- [ ] Biblioteca: hover sobre una card activa tilt 3D
- [ ] Biblioteca: "NO HAY RESULTADOS" aparece cuando el filtro no devuelve juegos
- [ ] Detalle: `/juego/bloque-buster` muestra la info de BLOQUE BUSTER
- [ ] Detalle: `/juego/inexistente` no crashea (juego no encontrado → mensaje o redirect)
- [ ] Reproductor: el HUD muestra puntuación subiendo en tiempo real con setInterval
- [ ] Reproductor: botón PAUSA detiene y reanuda el scoring
- [ ] Reproductor: botón FIN muestra el modal de Game Over con puntuación final
- [ ] Reproductor: guardar puntuación escribe en localStorage y muestra toast "PUNTUACIÓN GUARDADA"
- [ ] Reproductor: JUGAR DE NUEVO resetea score, vidas y nivel
- [ ] Auth: tabs Iniciar Sesión / Crear Cuenta alternan el campo email
- [ ] Auth: submit del formulario guarda el usuario en UserContext + localStorage
- [ ] Auth: "JUGAR COMO INVITADO" loguea como null y redirige a /biblioteca
- [ ] Salón: podium muestra top 3 del juego seleccionado
- [ ] Salón: tabla muestra 12 posiciones con animación rise
- [ ] Salón: si hay usuario logueado, aparece la fila "TU MEJOR MARCA"
- [ ] Salón: cambiar de juego en los tabs recalcula la tabla
- [ ] Footer visible en todas las rutas con el texto legal
- [ ] Layout responsive: el grid de biblioteca se adapta (auto-fill, minmax 280px)
- [ ] Layout responsive: detalle cambia a 1 columna en <900px
- [ ] Layout responsive: podium y tabla del salón se adaptan en <720px
- [ ] `npm run lint` pasa sin errores

## Decisions

- **Sí:** App Router con file-based routing (`/biblioteca`, `/juego/[id]`, etc.) en vez de hash-based routing del template. URLs reales, navegación nativa, mejor DX.
- **No:** Layouts anidados por ruta. Un solo `layout.tsx` raíz con Navbar + Footer + UserProvider para todas las páginas. Suficiente para el MVP.
- **Sí:** `app/data.ts` para los datos mock (en vez de `lib/data.ts`). El spec futuro que introduzca base de datos moverá esto a `lib/`.
- **Sí:** `"use client"` en todas las páginas. Toda la app depende de interactividad (tilt, scoring, formularios, localStorage). No hay beneficio de RSC en este MVP.
- **Sí:** React Context (`UserProvider`) para compartir estado de usuario. Evita prop drilling entre layout y páginas, y encapsula la lógica de localStorage.
- **No:** `useReducer` ni librería de estado externa. El estado es trivial (user + scores en localStorage). useState alcanza.
- **Sí:** `redirect()` de Next.js desde `app/page.tsx` a `/biblioteca`. Es más limpio que duplicar el contenido de biblioteca en la raíz.
- **No:** Server Actions para guardar scores. Todo ocurre en cliente vía localStorage. Se reemplazará cuando haya backend.
- **Sí:** Mantener el CSS del template como está, migrado a `globals.css`. Sin Tailwind utility classes para los componentes retro (rompería la estética pixel/neón).
- **No:** Componentes genéricos de UI tipo `Button`, `Card`. Cada pantalla tiene su markup específico del template. Si hay duplicación en el futuro, se extrae.
- **Sí:** Tipado TypeScript estricto para todos los componentes y datos. `Game`, `ScoreRow`, `User` ya definidos.

## Risks

| Risk | Mitigation |
| ---- | ---------- |
| `params` y `searchParams` son async en Next.js 16 | Usar `React.use()` o `await` antes de acceder. Las páginas son `"use client"`, así que `useParams()` de `next/navigation` funciona sincrónicamente en cliente. |
| `localStorage` no disponible en SSR o modo privado | Todas las páginas son `"use client"`. Envolver acceso a localStorage en try/catch con fallback silencioso (sin scores, sin usuario). |
| `steps()` en keyframes CSS no soportado en todos los navegadores | Los navegadores modernos lo soportan (Chrome, Firefox, Safari 15+). Si falla, la animación degrada a animación continua, no rompe layout. |

## What is **not** in this spec

- Juegos jugables reales (otro spec).
- Backend, base de datos, autenticación real (otro spec).
- SEO/metadatos por página (otro spec si aplica).
- Modo oscuro/claro alternativo (no planeado).
