# SPEC GJ-01 — FROGGER (Clásico)

> **Estado:** Borrador
> **Depende de:** 06-games-table-leaderboard-supabase
> **Fecha:** 2026-07-09
> **Game ID:** frogger
> **Tema:** frogger
> **Objetivo:** Implementar un Frogger fiel al original de 1981 — cruce de carriles en cuadrícula con vehículos, troncos y nenúfares.

---

## 1. Overview

**FROGGER** es un juego de arcade clásico donde el jugador controla una rana que debe cruzar una carretera con tráfico y un río con troncos a la deriva para alcanzar los nenúfares en la orilla opuesta. Movimiento en cuadrícula, colisiones por celda, sin físicas.

- **Categoría:** MAZE
- **Público objetivo:** Jugadores que buscan nostalgia arcade, retos de reflejos y precisión
- **Plataforma:** Canvas 2D, Next.js App Router, Supabase

---

## 2. Game Mechanics

### Bucle principal
1. La rana aparece en la fila inferior (zona segura inicial).
2. El jugador mueve la rana fila a fila hacia arriba usando las flechas.
3. Cada fila de carretera tiene vehículos que se desplazan horizontalmente a velocidad constante.
4. Cada fila de río tiene troncos/tortugas que se desplazan horizontalmente (direcciones opuestas por fila).
5. Si la rana está sobre un tronco, se mueve con él cada frame.
6. Si la rana alcanza un nenúfares, gana puntos y reaparece abajo.
7. Si la rana completa los 5 nenúfares, avanza de nivel.

### Controles
| Acción | Tecla |
|--------|-------|
| Arriba | ↑ / W |
| Abajo | ↓ / S |
| Izquierda | ← / A |
| Derecha | → / D |
| Pausa | Espacio |

### Progresión de dificultad
- **Nivel 1:** Velocidad base de vehículos, troncos largos (4-5 celdas), 30 segundos por cruce.
- **Cada nivel:** +15% velocidad vehículos, troncos 1 celda más cortos, -2 segundos de tiempo.
- **Nivel 5+:** Tortugas se sumergen (desaparecen temporalmente cada 3s).
- **Nivel 10+:** Troncos mínimos (2 celdas), velocidad máxima, sin bonus de tiempo.

### Sistema de puntuación
| Acción | Puntos |
|--------|--------|
| Cruzar un carril de carretera | +10 |
| Llegar a un nenúfares | +50 |
| Completar 5 nenúfares (nivel) | +1000 bonus |
| Bonus de tiempo restante | +10/segundo |
| Comer una mosca (bonus) | +200 |

### Vidas
- **3 vidas** iniciales.
- Muerte por: colisión con vehículo, caer al agua sin tronco, expirar tiempo.
- Al perder todas: game over.

---

## 3. Visual Design

### Paleta de colores (lime-based)
| Elemento | Color | Código |
|----------|-------|--------|
| Fondo carretera | Gris oscuro | #2a2a2a |
| Fondo río | Azul oscuro | #0a3d6b |
| Césped | Verde lima | #3a8f3a |
| Nenúfares | Verde lima claro | #5cb85c |
| Rana | Verde lima brillante | #7fff00 |
| Vehículos | Colores variados | Rojo #e74c3c, Azul #3498db, Blanco #ecf0f1, Amarillo #f1c40f |
| Troncos | Marrón | #8B4513 |
| Tortugas | Verde oscuro | #2e7d32 |
| Moscas | Amarillo | #ffd700 |
| Texto HUD | Blanco | #ffffff |

### Sprites (programáticos, sin assets)
- **Rana:** Triángulo verde 32x32 con ojos blancos y pupilas. Dos patas traseras.
- **Vehículos:** Rectángulos 32x32 (coches) o 64x32 (camiones) con ventanas y ruedas.
- **Troncos:** Rectángulos marrones 96-128px de ancho, líneas horizontales.
- **Tortugas:** Elipses verdes con caparazón, fade para sumersión.
- **Nenúfares:** Círculos verdes con pétalos radiales.
- **Moscas:** Punto amarillo con alas (arcos pequeños).

### Layout del canvas (800×600)
```
┌──────────────────────────────┐  Fila 0: HUD interno
│  🌸  🌸  🌸  🌸  🌸        │  Filas 1-5: Nenúfares (goal)
│  🪵  🐢  🪵  🐢  🪵        │  Filas 6-10: Río (troncos/tortugas)
│  ████████████████████████████│  Fila 11: Mediana segura
│  🚗  🚛  🚗  🚛  🚗        │  Filas 12-16: Carretera (vehículos)
│  🐸                        │  Fila 17: Inicio
└──────────────────────────────┘
```
Grid: 13 filas × 16 columnas. Cada celda = 50×45px.

### Animaciones
- **Rana:** 4 frames de salto (escala de patas).
- **Tortugas:** Fade in/out cada 3s (simula sumersión).
- **Colisión:** Flash rojo 0.5s.
- **Nenúfares:** Glow verde pulsante.

---

## 4. Data Model

### INSERT SQL para tabla `games`

```sql
INSERT INTO games (id, title, short, long, cat, cover, color)
VALUES (
  'frogger',
  'FROGGER',
  'Cruza la carretera y el río sin convertirte en papilla.',
  'Salta entre carriles de coches a toda velocidad y troncos a la deriva en el río. Llega a los nenúfares antes de que se acabe el tiempo. Un clásico del arcade de 1981.',
  'MAZE',
  'cover-frogger',
  'green'
);
```

### Interfaz TypeScript de props

```typescript
interface FroggerGameProps {
  paused: boolean;
  onScoreChange: (score: number) => void;
  onLivesChange: (lives: number) => void;
  onLevelChange: (level: number) => void;
  onGameOver: (score: number) => void;
}
```

---

## 5. Technical Architecture

### Estructura de archivos
```
app/games/frogger/
  └── play/
      └── page.tsx          # Play-page React Server Component

components/games/
  └── FroggerGame.tsx       # Componente canvas principal ("use client")
```

### Component API

**FroggerGame.tsx** — Componente principal:
- Recibe `FroggerGameProps`
- Contiene un `<canvas>` de 800×600
- Game loop con `requestAnimationFrame`
- Estado interno: `gameState` (menu, playing, paused, gameOver)
- HUD interno en canvas (score, nivel, vidas, tiempo)
- Llama a callbacks para sincronizar con React HUD

**page.tsx** — Play-page:
- Server Component que renderiza `<FroggerGame>`
- GameHUD React con score, vidas, nivel
- Modal GameOver con input de nombre y botón guardar
- Wiring de leaderboard con Supabase

### State management
- **Estado del juego:** `useRef` para mutable state (posición rana, arrays de vehículos/troncos, nivel, score)
- **Estado de React:** `useState` solo para HUD React (score, lives, level)
- **Colisiones:** AABB simple — superposición de rectángulos por fila

### Performance
- `requestAnimationFrame` a 60fps, lógica a 30fps (delta time accumulation)
- Pool de objetos: vehículos y troncos se reciclan al salir del canvas
- Canvas se re-dibuja completo cada frame (800×600 es pequeño)
- Sin assets: todo con Canvas API (`fillRect`, `arc`, `beginPath`)

---

## 6. Implementation Steps

### Paso 1: INSERT en Supabase
Ejecutar el INSERT SQL en la tabla `games` con los valores del Data Model.

### Paso 2: Crear `components/games/FroggerGame.tsx`
1. Definir interfaz `FroggerGameProps`
2. Implementar game loop con `requestAnimationFrame`
3. Crear grid de 13 filas × 16 columnas
4. Implementar movimiento de la rana (1 celda por tecla)
5. Crear vehículos (5 carriles, velocidades variables)
6. Crear troncos y tortugas (5 carriles de río)
7. Implementar colisiones por celda
8. Dibujar HUD interno en canvas
9. Implementar niveles y progresión
10. Implementar muerte y reinicio
11. Agregar animación de tortugas

### Paso 3: Crear `app/games/frogger/play/page.tsx`
1. Crear Server Component con `"use client"` para el juego
2. Integrar GameHUD de React
3. Integrar modal GameOver con input de nombre (pre-rellenado de localStorage)
4. Conectar onGameOver con inserción en Supabase scores
5. Conectar botón guardar (deshabilitar tras envío)
6. Conectar botón "Jugar de nuevo"
7. Agregar botón PAUSA/REANUDAR

### Paso 4: Verificación final
1. `npm run build` sin errores
2. `/games/frogger` muestra card correctamente
3. `/games/frogger/play` carga sin errores
4. Canvas renderiza y es jugable
5. Leaderboard muestra puntuación guardada
6. `/hall-of-fame` incluye el juego

---

## 7. Scope

### Dentro de alcance
- Grid-based movement clásico
- 5 carriles carretera + 5 carriles río + mediana + inicio
- 5 nenúfares como objetivo
- 3 vidas
- Timer por cruce (30s nivel 1, -2s por nivel)
- Puntuación y leaderboard con Supabase
- Doble HUD (canvas + React)
- 3 skins (classic, retro, neon)
- Pausa/Reanudar
- Modal game over con guardado

### Fuera de alcance
- Controles mobile (`@mobile-porter` post-implementación)
- Skins adicionales (`@skin-designer` post-implementación)
- RLS (ya en spec 06)
- Realtime en leaderboards
- Componente genérico CanvasGame
- Multiplayer
- Sonidos

---

## 8. Acceptance Criteria

- [ ] Fila INSERTada en `games` con id='frogger'
- [ ] Card de Frogger visible en `/games`
- [ ] `/games/frogger/play` carga sin errores de consola
- [ ] Canvas renderiza 800×600 con fondo carretera/río visible
- [ ] Rana se mueve 1 celda por tecla (↑↓←→)
- [ ] Rana se mueve con troncos en el río
- [ ] Vehículos causan muerte al contacto
- [ ] Tortugas causan ahogamiento si se sumergen
- [ ] Llegar a nenúfares otorga +50 puntos
- [ ] Completar 5 nenúfares avanza nivel
- [ ] HUD interno canvas muestra score, nivel, vidas, timer
- [ ] HUD React refleja score, vidas, nivel en tiempo real
- [ ] PAUSA/REANUDAR congela y reanuda
- [ ] Al perder todas las vidas: modal GameOver
- [ ] Modal pre-rellena nombre de localStorage
- [ ] Score se inserta en `scores` de Supabase
- [ ] Botón guardar se deshabilita tras envío
- [ ] Score aparece en leaderboard de `/games/frogger`
- [ ] Score aparece en `/hall-of-fame`
- [ ] "JUGAR DE NUEVO" reinicia partida
- [ ] `npm run build` sin errores
- [ ] Ninguna ruta existente devuelve 500

---

## 9. Decisions

| Decisión | Sí/No | Razón |
|----------|-------|-------|
| Doble HUD | Sí | Patrón estándar de todos los juegos |
| Callbacks como interfaz | Sí | onScoreChange, onLivesChange, onLevelChange, onGameOver |
| `dynamic(..., { ssr: false })` | Sí | Canvas no se renderiza en servidor |
| Play-page específica | Sí | Patrón estándar app/games/<id>/play/page.tsx |
| 3 vidas | Sí | Fiel al original; equilibrio dificultad/duración |
| Movimiento en cuadrícula | Sí | Mecánica central de Frogger |
| Timer por cruce | Sí | Presión temporal, fiel al original |
| RLS | No | Ya en spec 06 |
| Realtime leaderboards | No | No necesario |
| Componente genérico | No | Cada juego encapsula su canvas |
| Controles mobile | No | Post-implementación |
| Sonidos | No | Fuera de alcance |
| 13 filas de grid | Sí | 5 goals, 5 río, 1 mediana, 5 carretera, 1 inicio |
