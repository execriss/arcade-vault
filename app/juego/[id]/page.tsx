"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { GAMES, seededScores } from "../../data";

function difficulty(best: number): string {
  if (best >= 120000) return "EXPERTO ++";
  if (best >= 90000) return "EXPERTO";
  if (best >= 60000) return "AVANZADO";
  if (best >= 35000) return "INTERMEDIO";
  return "PRINCIPIANTE";
}

export default function JuegoDetallePage() {
  const params = useParams();
  const id = params.id as string;

  const game = GAMES.find((g) => g.id === id);

  if (!game) {
    return (
      <div className="av-hero" style={{ textAlign: "center", paddingTop: 80 }}>
        <h1 style={{ fontSize: 24, marginBottom: 16 }}>JUEGO NO ENCONTRADO</h1>
        <p style={{ color: "var(--ink-dim)", marginBottom: 24 }}>
          El juego &quot;{id}&quot; no existe en la bóveda.
        </p>
        <Link href="/biblioteca" className="btn ghost">
          VOLVER A LA BIBLIOTECA
        </Link>
      </div>
    );
  }

  const seed = game.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const leaderboard = seededScores(seed, 10);

  return (
    <div className="av-detail fade-in">
      <div className="detail-cover">
        <div className={`cover-bg ${game.cover}`} />
      </div>

      <div className="detail-info">
        <h2 className={`neon-${game.color}`}>{game.title}</h2>

        <div className="detail-tags">
          <span>{game.cat}</span>
        </div>

        <p>{game.long}</p>

        <div className="stat-strip">
          <div>
            <div className="l">Partidas</div>
            <div className="v">{game.plays}</div>
          </div>
          <div>
            <div className="l">Mejor Puntuación</div>
            <div className="v">{game.best.toLocaleString("es-ES")}</div>
          </div>
          <div>
            <div className="l">Dificultad</div>
            <div className="v">{difficulty(game.best)}</div>
          </div>
        </div>

        <div className="detail-actions">
          <Link href={`/jugar/${game.id}`} className="btn lg pulse">
            &#x25B6; JUGAR AHORA
          </Link>
          <Link href="/biblioteca" className="btn ghost lg">
            VOLVER
          </Link>
        </div>
      </div>

      <div style={{ gridColumn: "1 / -1" }}>
        <div className="leaderboard">
          <h3>TOP 10 — MEJORES PUNTUACIONES</h3>
          {leaderboard.map((row) => (
            <div
              key={row.rank}
              className={`lb-row ${row.rank === 1 ? "top1" : row.rank === 2 ? "top2" : row.rank === 3 ? "top3" : ""}`}
            >
              <span className="rk">#{row.rank}</span>
              <span className="pl">{row.name}</span>
              <span className="sc">{row.score.toLocaleString("es-ES")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
