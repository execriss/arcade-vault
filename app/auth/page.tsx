"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "../user-context";

export default function AuthPage() {
  const router = useRouter();
  const { login } = useUser();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    if (password.length < 3) return;
    if (tab === "register" && !email.trim()) return;
    login({ name: username.trim() });
    router.push("/biblioteca");
  };

  const handleGuest = () => {
    login(null);
    router.push("/biblioteca");
  };

  return (
    <div className="av-auth-wrap">
      <div className="auth-card fade-in">
        <div className="auth-header">
          <div className="mark" />
          <h2 className="neon-cyan">ARCADE VAULT</h2>
        </div>

        <div className="auth-tabs">
          <button
            className={tab === "login" ? "on" : ""}
            onClick={() => setTab("login")}
          >
            INICIAR SESIÓN
          </button>
          <button
            className={tab === "register" ? "on" : ""}
            onClick={() => setTab("register")}
          >
            CREAR CUENTA
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Usuario</label>
            <input
              type="text"
              placeholder="Tu nombre de piloto"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Contraseña</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {tab === "register" && (
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                placeholder="piloto@arcade.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}

          <button type="submit" className="btn cyan" style={{ width: "100%", marginTop: 8 }}>
            {tab === "login" ? "INICIAR SESIÓN" : "CREAR CUENTA"}
          </button>
        </form>

        <div className="auth-divider">o continúa como</div>

        <button
          className="btn ghost"
          style={{ width: "100%", marginBottom: 14 }}
          onClick={handleGuest}
        >
          JUGAR COMO INVITADO
        </button>

        <div className="social">
          <button className="btn ghost">DISCORD</button>
          <button className="btn ghost">GOOGLE</button>
        </div>
      </div>
    </div>
  );
}
