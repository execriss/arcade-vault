import { createClient } from '@/lib/supabase/server';
import type { GameRow, ScoreRow } from '@/lib/supabase/types';
import { getLocalGames } from '@/app/data/games';
import HallOfFameClient from './HallOfFameClient';

export default async function HallOfFame() {
  let typedGames: GameRow[] = [];

  try {
    const supabase = await createClient();
    const { data: games } = await supabase
      .from('games')
      .select('*')
      .order('created_at', { ascending: true });
    typedGames = (games as GameRow[]) ?? [];
  } catch {
    /* Supabase no disponible — se usa fallback local */
  }

  if (typedGames.length === 0) {
    typedGames = getLocalGames();
  }

  const firstGameId = typedGames[0]?.id ?? '';
  let initialScores: ScoreRow[] = [];

  if (firstGameId) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('scores')
        .select('*')
        .eq('game_id', firstGameId)
        .order('score', { ascending: false })
        .limit(12);
      initialScores = (data as ScoreRow[]) ?? [];
    } catch {
      /* scores vacío en fallback */
    }
  }

  return (
    <HallOfFameClient
      games={typedGames}
      initialScores={initialScores}
      initialTab={firstGameId}
    />
  );
}
