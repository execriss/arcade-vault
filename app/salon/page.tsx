"use client";

import { useState, useMemo } from "react";
import { GAMES, seededScores } from "../data";
import { useUser } from "../user-context";

function hashId(id: string): number {
  return id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
}

export default function SalonPage() {
  const [selectedGameId, setSelectedGameId] = useState(GAMES[0].id);
  const { user, scores } = useUser();

  const leaderboard = useMemo(() => {
    return seededScores(hashId(selectedGameId), 12);
  }, [selectedGameId]);

  const podium = leaderboard.slice(0, 3);
  const [gold, silver, bronze] = podium.length === 3
    ? [podium[0], podium[2], podium[1]]
    : [podium[0], podium[1], podium[2]];

  const userBest = useMemo(() => {
    if (!user) return null;
    const userScores = scores.filter((s) => s.game === selectedGameId);
    if (userScores.length === 0) return null;
    const best = userScores.reduce((max, s) => (s.score > max.score ? s : max), userScores[0]);
    return best.score;
  }, [user, scores, selectedGameId]);

  const rankClass = (rank: number) =>
    rank === 1 ? "top1" : rank === 2 ? "top2" : rank === 3 ? "top3" : "";

  return (
    <div className="av-hall fade-in">
      <div className="hall-head">
        <h1>SALÓN DE LA FAMA</h1>
        <p>Las mejores puntuaciones de la bóveda</p>
      </div>

      <div className="hall-tabs">
        {GAMES.map((g) => (
          <button
            key={g.id}
            className={`chip${selectedGameId === g.id ? " active" : ""}`}
            onClick={() => setSelectedGameId(g.id)}
          >
            {g.title}
          </button>
        ))}
      </div>

      <div className="podium">
        <div className="podium-slot silver">
          <div className="rank-num">2</div>
          <div className="name">{silver?.name ?? "---"}</div>
          <div className="score">
            {silver?.score.toLocaleString("es-ES") ?? "---"}
          </div>
          <div className="date">{silver?.date ?? ""}</div>
        </div>

        <div className="podium-slot gold">
          <div className="rank-num">1</div>
          <div className="name">{gold?.name ?? "---"}</div>
          <div className="score">
            {gold?.score.toLocaleString("es-ES") ?? "---"}
          </div>
          <div className="date">{gold?.date ?? ""}</div>
        </div>

        <div className="podium-slot bronze">
          <div className="rank-num">3</div>
          <div className="name">{bronze?.name ?? "---"}</div>
          <div className="score">
            {bronze?.score.toLocaleString("es-ES") ?? "---"}
          </div>
          <div className="date">{bronze?.date ?? ""}</div>
        </div>
      </div>

      <div className="hall-table">
        <div className="th">
          <span>RANK</span>
          <span>JUGADOR</span>
          <span>PUNTUACIÓN</span>
          <span>FECHA</span>
        </div>

        {userBest !== null && (
          <div className="tr you-label">
            <span>
              &#x2605; TU MEJOR MARCA: {userBest.toLocaleString("es-ES")}
            </span>
          </div>
        )}

        {leaderboard.map((row) => (
          <div
            key={row.rank}
            className={`tr ${rankClass(row.rank)}`}
            style={{
              animationDelay: `${(row.rank - 1) * 40}ms`,
            }}
          >
            <span className="rk">#{row.rank}</span>
            <span className="pl">{row.name}</span>
            <span className="sc">{row.score.toLocaleString("es-ES")}</span>
            <span className="dt">{row.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
