import type { GameRow } from '@/lib/supabase/types';

/**
 * Fallback local con los juegos realmente implementados.
 * La app intenta leer desde Supabase primero; si la tabla está vacía,
 * no existe o falla la conexión, usa este array para que la UI no
 * quede sin contenido.
 */
export const LOCAL_GAMES: GameRow[] = [
  {
    id: 'asteroids',
    title: 'ASTEROIDS',
    short: 'Pulveriza rocas en gravedad cero.',
    long:
      'Tu nave triangular flota en vacío absoluto. Dispara y rota para dividir rocas en fragmentos cada vez más pequeños. Supera niveles y acumula puntos antes de que los asteroides te alcancen.',
    cat: 'SHOOTER',
    cover: 'cover-rocas',
    color: 'yellow',
    created_at: '2026-05-15T00:00:00Z',
  },
  {
    id: 'tetris',
    title: 'CAÍDA',
    short: 'Encaja las piezas antes de que el techo te aplaste.',
    long:
      'Piezas geométricas descienden desde la oscuridad. Rótalas, encástralas y limpia líneas para sobrevivir. La velocidad aumenta sin piedad cada 10 líneas.',
    cat: 'PUZZLE',
    cover: 'cover-tetro',
    color: 'magenta',
    created_at: '2026-05-20T00:00:00Z',
  },
  {
    id: 'snake',
    title: 'SERPENTINA',
    short: 'Crece sin morder tu propia cola.',
    long:
      'Una serpiente de luz recorre la grilla buscando núcleos magenta. Cada bocado la alarga y la hace más veloz. Un movimiento en falso y se devora a sí misma.',
    cat: 'ARCADE',
    cover: 'cover-snake',
    color: 'green',
    created_at: '2026-05-25T00:00:00Z',
  },
  {
    id: 'frogger',
    title: 'RANARIA',
    short: 'Cruza la autopista de pixeles.',
    long:
      'Salta entre carriles de coches a toda velocidad y troncos a la deriva en el río. Llega a los nenúfares antes de que se acabe el tiempo.',
    cat: 'ARCADE',
    cover: 'cover-frogger',
    color: 'green',
    created_at: '2026-05-30T00:00:00Z',
  },
  {
    id: 'arkanoid',
    title: 'BLOQUE BUSTER',
    short: 'Rebota la pelota y destruye muros de neón.',
    long:
      'Pilota una nave-paleta y rebota un núcleo de plasma para pulverizar muros de bloques cromáticos. Cada nivel reorganiza la grilla en patrones imposibles. ¿Hasta dónde llegará tu racha?',
    cat: 'ARCADE',
    cover: 'cover-bricks',
    color: 'cyan',
    created_at: '2026-06-05T00:00:00Z',
  },
];

export function getLocalGames(): GameRow[] {
  return LOCAL_GAMES;
}

export function getLocalGameById(id: string): GameRow | undefined {
  return LOCAL_GAMES.find((g) => g.id === id);
}
