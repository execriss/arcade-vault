"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { GAMES } from "../../data";
import { useUser } from "../../user-context";

const SCORE_TICK = 7;
const TICK_MS = 80;

export default function JugarPage() {
  const params = useParams();
  const id = params.id as string;

  const game = GAMES.find((g) => g.id === id);
  const { user, saveScore } = useUser();

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [paused, setPaused] = useState(false);
  const [over, setOver] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [initials, setInitials] = useState("");
  const [saved, setSaved] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startInterval = useCallback(() => {
    stopInterval();
    intervalRef.current = setInterval(() => {
      setScore((s) => {
        const next = s + SCORE_TICK;
        if (next > 0 && next % 500 === 0) {
          setLevel((l) => l + 1);
        }
        return next;
      });
    }, TICK_MS);
  }, [stopInterval]);

  useEffect(() => {
    if (!paused && !over) startInterval();
    else stopInterval();
    return stopInterval;
  }, [paused, over, startInterval, stopInterval]);

  const handlePause = () => setPaused((p) => !p);
  const handleFinish = () => {
    setPaused(false);
    setOver(true);
  };

  const handleSave = () => {
    const name = initials.trim().toUpperCase() || (user?.name ?? "AAA");
    saveScore({ game: id, score, name, at: Date.now() });
    setSaved(true);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleRestart = () => {
    setScore(0);
    setLives(3);
    setLevel(1);
    setPaused(false);
    setOver(false);
    setSaved(false);
    setInitials("");
    setShowToast(false);
  };

  if (!game) {
    return (
      <div className="av-hero fade-in" style={{ textAlign: "center", paddingTop: 80 }}>
        <h1 style={{ fontSize: 24, marginBottom: 16 }}>JUEGO NO ENCONTRADO</h1>
        <Link href="/biblioteca" className="btn ghost">
          VOLVER A LA BIBLIOTECA
        </Link>
      </div>
    );
  }

  return (
    <div className="av-player fade-in">
      <div className="player-hud">
        <div className="hud-stat">
          <span className="l">JUGADOR</span>
          <span className="v">{user?.name?.toUpperCase() ?? "INVITADO"}</span>
        </div>
        <div className="hud-stat">
          <span className="l">PUNTUACIÓN</span>
          <span className="v">{score.toLocaleString("es-ES")}</span>
        </div>
        <div className="hud-stat lives">
          <span className="l">VIDAS</span>
          <span className="v">{lives}</span>
        </div>
        <div className="hud-stat level">
          <span className="l">NIVEL</span>
          <span className="v">{level}</span>
        </div>
        <div className="hud-actions">
          <button
            className={`btn ghost${paused && !over ? " yellow" : ""}`}
            onClick={handlePause}
            disabled={over}
          >
            {paused ? "▶ REANUDAR" : "⏸ PAUSA"}
          </button>
          <button
            className="btn ghost magenta"
            onClick={handleFinish}
            disabled={over}
          >
            ⏹ FIN
          </button>
        </div>
      </div>

      <div className="crt">
        <div className="crt-screen">
          <div className="crt-content">
            <div className="game-arena">
              <div className="grid-floor" />
              <div className="player-ship" />
              <div className="enemy e1" />
              <div className="enemy e2" />
              <div className="enemy e3" />

              {!over && (
                <div
                  style={{
                    position: "absolute",
                    top: "10%",
                    left: "50%",
                    transform: "translateX(-50%)",
                    fontFamily: "var(--pixel)",
                    fontSize: 16,
                    color: "var(--yellow)",
                    textShadow: "0 0 8px var(--yellow)",
                  }}
                >
                  {score.toLocaleString("es-ES")}
                </div>
              )}

              {paused && !over && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(0,0,0,0.6)",
                    fontFamily: "var(--pixel)",
                    fontSize: 22,
                    color: "var(--yellow)",
                    textShadow: "0 0 8px var(--yellow)",
                  }}
                >
                  PAUSA
                </div>
              )}
            </div>
          </div>
          <div className="crt-bottom">
            <span className="led">SIGNAL</span>
            <span>
              {game.title} — {game.cat}
            </span>
          </div>
        </div>
      </div>

      {over && (
        <div className="modal-bd">
          <div className="modal">
            <h2>GAME OVER</h2>
            <div className="final-label">PUNTUACIÓN FINAL</div>
            <div className="final">{score.toLocaleString("es-ES")}</div>

            {!saved ? (
              <>
                <div className="input-row">
                  <input
                    type="text"
                    placeholder="TUS INICIALES"
                    maxLength={3}
                    value={initials}
                    onChange={(e) =>
                      setInitials(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3)
                      )
                    }
                  />
                </div>
                <div className="actions">
                  <button className="btn yellow" onClick={handleSave}>
                    GUARDAR PUNTUACIÓN
                  </button>
                </div>
              </>
            ) : (
              showToast && (
                <div className="toast-saved">PUNTUACIÓN GUARDADA</div>
              )
            )}

            <div className="actions" style={{ marginTop: 18 }}>
              <button className="btn" onClick={handleRestart}>
                JUGAR DE NUEVO
              </button>
              <Link href={`/juego/${id}`} className="btn ghost">
                FICHA DEL JUEGO
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
