import { createClient } from '@/lib/supabase/server';
import type { GameRow } from '@/lib/supabase/types';
import { getLocalGames } from '@/app/data/games';
import GamesGrid from './GamesGrid';

export default async function Biblioteca() {
  let games: GameRow[] = [];

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('games')
      .select('*')
      .order('created_at', { ascending: true });
    games = (data as GameRow[]) ?? [];
  } catch {
    /* Supabase no disponible — se usa fallback local */
  }

  if (games.length === 0) {
    games = getLocalGames();
  }

  return (
    <div className="fade-in">
      <section className="av-hero">
        <h1 className="flicker">ARCADE VAULT</h1>
        <div className="sub">
          INSERTA UNA MONEDA PARA JUGAR <span className="blink">_</span>
        </div>
      </section>
      <GamesGrid games={games} />
    </div>
  );
}
