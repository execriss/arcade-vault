# SPEC GJ-02 — FROG FRENZY (Variante Arcade)

> **Estado:** Borrador
> **Depende de:** 06-games-table-leaderboard-supabase
> **Fecha:** 2026-07-09
> **Game ID:** frog-frenzy
> **Tema:** frogger
> **Objetivo:** Implementar una variante arcade de Frogger con power-ups, combo multiplier y supervivencia progresiva — más acción, más rejugabilidad.

---

## 1. Overview

**FROG FRENZY** toma el concepto de Frogger y lo transforma en un juego de supervivencia arcade. En lugar de cruzar y volver, el jugador debe sobrevivir oleadas infinitas de obstáculos cada vez más rápidos y densos. Power-ups temporales, combo multiplier por cruces exitosos, y un sistema de puntuación que recompensa la agresividad. Cada ronda dura 60 segundos — sobrevive el mayor tiempo posible y acumula la mayor puntuación.

- **Categoría:** ARCADE
- **Público objetivo:** Jugadores que buscan acción rápida, rejugabilidad infinita, y retos de reflejos
- **Inspiración:** Frogger + Centipede (oleadas) + Galaga (power-ups)

---

## 2. Game Mechanics

### Bucle principal
1. La rana aparece en la parte inferior de un canvas de 16 filas.
2. El jugador debe cruzar hacia arriba (carretera → río → bosque → meta).
3. Cada cruce exitoso otorga puntos × combo multiplier.
4. Cada 60 segundos comienza una nueva "ronda" con mayor dificultad.
5. Power-ups aparecen aleatoriamente en los carriles.
6. El juego termina cuando se pierden todas las vidas.

### Controles
| Acción | Tecla |
|--------|-------|
| Arriba | ↑ / W |
| Abajo | ↓ / S |
| Izquierda | ← / A |
| Derecha | → / D |
| Pausa | Espacio |

### Zones del canvas (16 filas)
```
Fila 0:    HUD interno
Fila 1-3:  META (bosque — zona de llegada)
Fila 4-7:  RÍO (troncos + tortugas + corrientes)
Fila 8:    MEDIANA segura
Fila 9-13: CARRETERA (vehículos + obstáculos)
Fila 14:   INICIO segura
Fila 15:   Power-up display
```

### Power-ups (aparecen cada 15-20 segundos, duran 5s)
| Power-up | Efecto | Color |
|----------|--------|-------|
| 🛡️ Escudo | Inmunidad a colisiones por 5s | Cyan |
| ⚡ Velocidad | Movimiento 2x por 5s | Amarillo |
| 🧲 Imán | Atrae power-ups cercanos | Magenta |
| 🎯 Lengua | Alcance +2 filas de salto | Verde |
| 💎 Doble puntos | x2 en score por 5s | Blanco |

### Combo multiplier
- Comienza en x1.
- Cada cruce exitoso sin morir: +0.5 (x1, x1.5, x2, x2.5, ...).
- Al morir: resetea a x1.
- Máximo: x5.

### Sistema de puntuación
| Acción | Puntos |
|--------|--------|
| Cruzar un carril | +10 × combo |
| Llegar a meta | +200 × combo |
| Completar ronda (60s) | +500 bonus |
| Recoger power-up | +50 |
| Montar tronco | +5/segundo |
| Sobrevivir 10s sin morir | +100 bonus |

### Dificultad por rondas
| Ronda | Velocidad | Densidad | Nuevos obstáculos |
|-------|-----------|----------|-------------------|
| 1 | x1.0 | Baja | — |
| 2 | x1.2 | Media | Tortugas sumergibles |
| 3 | x1.4 | Alta | Camiones dobles |
| 4 | x1.6 | Muy alta | Águilas (vuelan sobre río) |
| 5+ | +0.2/ronda | Máxima | Mezcla aleatoria |

### Vidas
- **3 vidas** iniciales.
- Muerte por: colisión con vehículo, caer al agua, contacto con águila.
- Power-up escudo otorga 5s de inmunidad.
- Al perder todas: game over.

---

## 3. Visual Design

### Paleta de colores (lime-based, variante más vibrante)
| Elemento | Color | Código |
|----------|-------|--------|
| Fondo general | Negro profundo | #0a0a0a |
| Carretera | Gris con líneas | #333333 |
| Río | Azul neón | #00bfff |
| Bosque/Meta | Verde lima brillante | #00ff41 |
| Rana | Verde lima | #7fff00 |
| Vehículos | Neón variado | Rojo #ff0040, Cyan #00ffff, Magenta #ff00ff |
| Troncos | Marrón cálido | #cd853f |
| Tortugas | Verde esmeralda | #00ff80 |
| Power-ups | Colores distintivos | Ver tabla arriba |
| Score/Combo | Amarillo dorado | #ffd700 |
| HUD | Blanco neón | #e0e0ff |

### Sprites (programáticos, estilo neón)
- **Rana:** Triángulo 32x32 con contorno neón verde brillante, ojos grandes.
- **Vehículos:** Formas geométricas con glow: rectángulos con bordes luminosos.
- **Troncos:** Rectángulos con textura de corteza (líneas onduladas).
- **Tortugas:** Hexágonos verdes con patrón de caparazón.
- **Águilas:** Triángulos negros con alas expandibles (aparecen en ronda 4+).
- **Power-ups:** Iconos simples con glow pulsante: escudo (círculo), rayo (zigzag), etc.
- **Meta:** Zona de bosque con árboles triangulares verdes y glow.

### Layout del canvas (800×600)
Grid: 16 filas × 16 columnas. Cada celda = 50×37.5px (redondeado a 50×37).

### Animaciones
- **Rana:** Ciclo de salto (3 frames), flash al recoger power-up.
- **Power-ups:** Glow pulsante, rotación lenta.
- **Combo multiplier:** Texto flotante "+x2.5" que se eleva y desvanece.
- **Ronda nueva:** Flash de pantalla con texto "RONDA X" por 2 segundos.
- **Muerte:** Explosión de partículas verdes (12 partículas en dispersión radial).

---

## 4. Data Model

### INSERT SQL para tabla `games`

```sql
INSERT INTO games (id, title, short, long, cat, cover, color)
VALUES (
  'frog-frenzy',
  'FROG FRENZY',
  'Cruza, sobrevive, combo — Frogger al máximo.',
  'Una variante arcade de Frogger con oleadas infinitas, power-ups temporales y combo multiplier. Sobrevive las rondas más intensas y acumula la mayor puntuación posible.',
  'ARCADE',
  'cover-frog-frenzy',
  'green'
);
```

### Interfaz TypeScript de props

```typescript
interface FrogFrenzyGameProps {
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
app/games/frog-frenzy/
  └── play/
      └── page.tsx          # Play-page React Server Component

components/games/
  └── FrogFrenzyGame.tsx    # Componente canvas principal ("use client")
```

### Component API

**FrogFrenzyGame.tsx** — Componente principal:
- Recibe `FrogFrenzyGameProps`
- Contiene `<canvas>` de 800×600
- Game loop con `requestAnimationFrame`
- Estado interno: `gameState`, `round`, `combo`, `activePowerUp`, `timer`
- Sistema de oleadas con timer de 60 segundos por ronda
- Pool de power-ups con cooldowns
- HUD interno en canvas

**page.tsx** — Play-page:
- Server Component con `<FrogFrenzyGame>`
- GameHUD React con score, vidas, nivel, combo
- Modal GameOver con score y posición en leaderboard
- Wiring Supabase para scores

### State management
- **Estado del juego:** `useRef` — posición rana, arrays de vehículos/troncos, power-ups activos, combo multiplier, timer de ronda, ronda actual
- **Estado de React:** `useState` — score, lives, level (para HUD React)
- **Power-ups:** Array de power-ups activos con timestamps de expiración
- **Combo:** Variable mutable que se incrementa con cada cruce y resetea al morir

### Performance
- `requestAnimationFrame` a 60fps, lógica a 30fps
- Object pooling agresivo: vehículos y tronchos reciclados
- Power-ups: pool de 5-10 objetos reutilizados
- Partículas de muerte: array temporal que se limpia tras 1 segundo
- Canvas redibujado completo (800×600)
- Sin assets externos: todo con Canvas API

---

## 6. Implementation Steps

### Paso 1: INSERT en Supabase
Ejecutar el INSERT SQL en tabla `games` con los valores del Data Model.

### Paso 2: Crear `components/games/FrogFrenzyGame.tsx`
1. Definir interfaz `FrogFrenzyGameProps`
2. Implementar game loop con `requestAnimationFrame`
3. Crear grid de 16 filas × 16 columnas
4. Implementar movimiento de la rana (1 celda por tecla)
5. Crear sistema de vehículos (5 carriles, velocidades progresivas)
6. Crear sistema de troncos y tortugas (4 carriles de río)
7. Implementar detección de colisiones AABB
8. Implementar sistema de rondas con timer de 60s
9. Implementar combo multiplier (x1 a x5, reset al morir)
10. Crear sistema de power-ups (5 tipos, spawns aleatorios, duración 5s)
11. Crear sistema de partículas para muerte
12. Implementar progresión de dificultad por rondas
13. Dibujar HUD interno (score, combo, vidas, timer, ronda)

### Paso 3: Crear `app/games/frog-frenzy/play/page.tsx`
1. Crear Server Component con `"use client"` para el juego
2. Integrar GameHUD React (score, vidas, nivel, combo display)
3. Integrar modal GameOver con input de nombre (localStorage)
4. Conectar onGameOver con inserción en Supabase scores
5. Conectar botón guardar (deshabilitar tras envío)
6. Conectar "Jugar de nuevo" para reiniciar
7. Agregar botón PAUSA/REANUDAR

### Paso 4: Verificación final
1. `npm run build` sin errores
2. `/games/frog-frenzy` muestra card correctamente
3. `/games/frog-frenzy/play` carga sin errores
4. Canvas renderiza y es jugable
5. Sistema de rondas funciona (timer visible)
6. Power-ups aparecen y tienen efecto
7. Combo multiplier funciona y resetea al morir
8. Leaderboard muestra puntuación
9. `/hall-of-fame` incluye el juego

---

## 7. Scope

### Dentro de alcance
- Grid-based movement (1 celda por tecla)
- 5 carriles carretera + 4 carriles río + mediana + inicio + meta
- Sistema de rondas (60s cada una)
- 5 tipos de power-ups temporales
- Combo multiplier (x1 a x5)
- Progresión de dificultad por rondas
- Águilas como obstáculo (ronda 4+)
- Sistema de partículas para muerte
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
- Desbloqueo de personajes/ranas

---

## 8. Acceptance Criteria

- [ ] Fila INSERTada en `games` con id='frog-frenzy'
- [ ] Card de Frog Frenzy visible en `/games`
- [ ] `/games/frog-frenzy/play` carga sin errores de consola
- [ ] Canvas renderiza 800×600 con fondo neón visible
- [ ] Rana se mueve 1 celda por tecla (↑↓←→)
- [ ] Rana se mueve con troncos en el río
- [ ] Vehículos causan muerte al contacto
- [ ] Tortugas causan ahogamiento si se sumergen
- [ ] Llegar a meta otorga +200 × combo puntos
- [ ] Combo multiplier incrementa con cada cruce (+0.5)
- [ ] Combo resetea a x1 al morir
- [ ] Power-ups aparecen cada 15-20 segundos con efecto visual
- [ ] Power-up escudo otorga inmunidad 5s
- [ ] Sistema de rondas con timer de 60s visible
- [ ] Ronda nueva incrementa velocidad y densidad de obstáculos
- [ ] HUD interno canvas muestra score, combo, vidas, timer, ronda
- [ ] HUD React refleja score, vidas, nivel en tiempo real
- [ ] PAUSA/REANUDAR congela y reanuda
- [ ] Al perder todas las vidas: modal GameOver
- [ ] Modal pre-rellena nombre de localStorage
- [ ] Score se inserta en `scores` de Supabase
- [ ] Botón guardar se deshabilita tras envío
- [ ] Score aparece en leaderboard de `/games/frog-frenzy`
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
| 3 vidas | Sí | Estándar arcade; power-ups escudo compensan la dificultad |
| Movimiento en cuadrícula | Sí | Consistencia con Frogger clásico; más preciso que movimiento libre |
| Combo multiplier | Sí | Diferenciador clave vs. Frogger clásico; recompensa agresividad |
| Power-ups temporales | Sí | Añaden profundidad estratégica sin romper la mecánica base |
| Sistema de rondas (60s) | Sí | Estructura temporal clara; fácil de entender; crea urgencia |
| Águilas como obstáculo | Sí | Nuevo enemigo a partir de ronda 4; añade variedad visual y mecánica |
| RLS | No | Ya en spec 06 |
| Realtime leaderboards | No | No necesario |
| Componente genérico | No | Cada juego encapsula su canvas |
| Controles mobile | No | Post-implementación |
| Sonidos | No | Fuera de alcance |
| Desbloqueo de personajes | No | Fuera de alcance; añadiría sistema de persistencia |
| Movimiento libre (no grid) | No | Rompería la identidad Frogger; colisiones serían más complejas |
