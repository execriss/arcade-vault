# SPEC 02 — Landing page (Inicio)

> **Status:** Implementado · **Depends on:** 01-mvp-visual-arcade-vault · **Date:** 2026-06-21
> **Objective:** Implementar la página de inicio en `/` con las 7 secciones del template (Hero, Features, Games Preview, Stats, Actividad en Vivo, Precios/FAQ, CTA Final), actualizar el nav con link a Inicio, y mantener la navegación funcional en desktop y mobile.

## Scope

**In:**

- Página de inicio en `/` (reemplaza el redirect actual a `/biblioteca`)
- 7 secciones del template: Hero, "¿Por qué Arcade Vault?", Games Preview, Stats, Actividad en Vivo, Precios/FAQ, CTA Final
- Componentes auxiliares: `FloatingSilhouettes`, `MiniCard`, `FeatureIcon` (extraídos del template)
- Hook `useReveal` con IntersectionObserver para animaciones de entrada por scroll
- Datos de "Últimas Puntuaciones" y "Top Jugadores" inline en el componente
- Datos de Games Preview tomados de `GAMES` en `app/data.ts` (primeros 6)
- Nav actualizado: link "Inicio" como primer item (desktop + mobile panel)
- Navegación desde Home hacia: `/biblioteca`, `/auth`, `/juego/[id]`, `/salon`
- CSS de home ya incluido en `globals.css` (migrado en spec 01)

**Out of scope (for future specs):**

- Sección "Acerca de" (about) — spec separado
- Datos reales de actividad en vivo (solo mock inline)
- Animaciones de transición entre rutas
- SEO / metadatos de la landing
- Gamepad interactivo del template (decoración no incluida en home)

## Data model

Esta sección no introduce nuevas estructuras de datos.

- Los juegos del preview se consumen de `GAMES` en `app/data.ts` (ya definido en spec 01).
- Las puntuaciones recientes y top jugadores están hardcodeados inline en el componente Home.
- No hay nuevos tipos, contextos ni claves de localStorage.

## Implementation plan

1. Crear `app/page.tsx` como `"use client"` con el componente `Home` y sus auxiliares (`FloatingSilhouettes`, `MiniCard`, `FeatureIcon`) + hook `useReveal`. Las 7 secciones del template, navegación con `next/link` hacia `/biblioteca`, `/auth`, `/juego/[id]`, `/salon`.

2. Actualizar `app/nav.tsx`: agregar link "Inicio" (`/`) como primer item en `.links` y en el panel mobile. Ajustar `isActive` para que `/` active correctamente. El logo ahora navega a `/` en vez de `/biblioteca`.

3. Verificar `npm run build` y `npm run lint` sin errores.

## Acceptance criteria

- [ ] `npm run build` compila sin errores ni warnings
- [ ] `npm run lint` pasa sin errores
- [ ] Navegar a `/` muestra la página de inicio (ya no redirige a `/biblioteca`)
- [ ] Hero: título de 3 líneas visible con gradientes cyan y magenta
- [ ] Hero: siluetas pixel flotantes visibles con animación `float`
- [ ] Hero: botón "EXPLORAR JUEGOS" navega a `/biblioteca`
- [ ] Hero: botón "CREAR CUENTA" navega a `/auth`
- [ ] Features: 4 cards (Gamepad, Free, Trophy, Rocket) visibles con iconos SVG pixel
- [ ] Features: hover sobre card activa elevación y borde de color
- [ ] Games Preview: muestra las primeras 6 mini-cards de `GAMES`
- [ ] Games Preview: clic en mini-card navega a `/juego/[id]` correspondiente
- [ ] Games Preview: botón "VER TODOS LOS JUEGOS" navega a `/biblioteca`
- [ ] Stats: 3 bloques (12+ JUEGOS, MILES DE PARTIDAS, GLOBAL RANKING) visibles
- [ ] Actividad en Vivo: panel "ÚLTIMAS PUNTUACIONES" muestra 7 filas
- [ ] Actividad en Vivo: panel "TOP JUGADORES · HOY" muestra 5 filas
- [ ] Actividad en Vivo: link "VER SALÓN" navega a `/salon`
- [ ] Precios: card "JUGADOR VAULT" con precio $0 y lista de beneficios visible
- [ ] Precios: 3 preguntas FAQ visibles
- [ ] Precios: botón "EMPEZAR GRATIS" navega a `/auth`
- [ ] CTA Final: título "¿LISTO PARA JUGAR?" y botón "INSERTAR MONEDA" visible
- [ ] CTA Final: botón "INSERTAR MONEDA" navega a `/biblioteca`
- [ ] Secciones con `reveal` aparecen con fade-in al hacer scroll (IntersectionObserver)
- [ ] Nav: link "Inicio" aparece como primer item en desktop y mobile
- [ ] Nav: link "Inicio" tiene clase `active` cuando la ruta es `/`
- [ ] Nav: logo navega a `/` en vez de `/biblioteca`
- [ ] Responsive: feature-grid colapsa a 2 columnas en <980px y 1 columna en <520px
- [ ] Responsive: mini-rail colapsa a 3 columnas en <1100px y 2 en <600px
- [ ] Responsive: stats-inner colapsa a 1 columna en <720px
- [ ] Playwright: screenshot desktop (1920x1080) de `/` — verificar que hero, features, y mini-rail se ven completos. Guardar en `.playwright-screenshots/home-desktop.png`
- [ ] Playwright: screenshot mobile (375x812) de `/` — verificar que el nav tiene hamburguesa y las secciones se ven en 1 columna. Guardar en `.playwright-screenshots/home-mobile.png`
- [ ] Playwright: snapshot de `/` — verificar que el link "Inicio" existe en el nav y está activo
- [ ] Playwright: hacer scroll hasta CTA Final y verificar que `reveal` activó las secciones intermedias (clase `in` presente en elementos `.reveal`)

## Decisions

- **Sí:** Home en `/` como landing page. Es el estándar y evita una ruta `/inicio` redundante. Reemplaza el `redirect("/biblioteca")` anterior.
- **Sí:** Componente `"use client"` para `page.tsx`. Requiere `useReveal` (IntersectionObserver), botones interactivos, y navegación. Sin beneficio de RSC aquí.
- **Sí:** Datos de actividad inline en el componente. Son mock estáticos del template, no justifica moverlos a `data.ts`. Si en el futuro se vuelven dinámicos, se refactorizan.
- **Sí:** `useReveal` con IntersectionObserver como hook local dentro del componente Home. Simple, sin dependencias externas. Sigue el patrón del template.
- **Sí:** Componentes auxiliares (`FloatingSilhouettes`, `MiniCard`, `FeatureIcon`) como funciones internas en `page.tsx`. Son específicos de home y no se reutilizan en otras páginas. Si en el futuro se necesitan fuera, se extraen.
- **Sí:** Agregar "Inicio" como primer link en nav (desktop + mobile). Sigue el template de referencia y el usuario lo confirmó.
- **Sí:** Cambiar la navegación del logo de `/biblioteca` a `/`. Es el comportamiento natural de un logo en una web con landing.
- **No:** Modificar `globals.css`. Todo el CSS de home ya fue migrado en el spec 01. Solo se agregan las clases `home`, `home-hero`, etc. si faltara alguna, pero no debería.
- **No:** Crear una ruta `/inicio`. El usuario confirmó seguir el estándar de `/`.

## Risks

| Risk | Mitigation |
| ---- | ---------- |
| `GAMES` se referencia como global en el template original (`home.jsx` usa `GAMES` sin import). En Next.js debe importarse de `app/data.ts`. | Importar `GAMES` explícitamente en `page.tsx`. |
| `useReveal` usa `document.querySelectorAll` e `IntersectionObserver`, APIs solo de navegador. | Componente `"use client"`. El hook se ejecuta solo en `useEffect`, seguro en SSR. |
| La página tiene 7 secciones con muchos nodos DOM (SVGs, animaciones CSS). Puede afectar LCP. | Las animaciones son CSS (GPU-accelerated). El IntersectionObserver solo activa secciones visibles. Aceptable para el scope actual. |
| `globals.css` ya tiene los estilos migrados, pero alguna clase suelta del template de home podría faltar. | Verificar visualmente con Playwright al final. Si falta, se agrega en `globals.css`. |
