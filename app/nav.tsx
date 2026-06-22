"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "./user-context";

export default function Nav() {
  const pathname = usePathname();
  const { user, signOut } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const isActive = (path: string) => pathname === path;

  return (
    <>
      <nav className="av-nav">
        <Link href="/" className="logo" onClick={closeMenu}>
          <div className="logo-mark" />
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </Link>

        <div className="links">
          <Link
            href="/"
            className={isActive("/") ? "active" : ""}
          >
            Inicio
          </Link>
          <Link
            href="/biblioteca"
            className={isActive("/biblioteca") ? "active" : ""}
          >
            Biblioteca
          </Link>
          <Link
            href="/acerca"
            className={isActive("/acerca") ? "active" : ""}
          >
            Acerca de
          </Link>
          <Link
            href="/salon"
            className={isActive("/salon") ? "active" : ""}
          >
            Salón de la Fama
          </Link>
        </div>

        <div className="spacer" />

        <div className="coin-counter">
          <span className="coin" />
          <span>CRÉDITOS · 03</span>
        </div>

        <div className="auth-btn">
          {user ? (
            <button className="btn ghost" onClick={signOut} title={user.name}>
              {user.name} ▾
            </button>
          ) : (
            <Link href="/auth" className="btn">
              Iniciar Sesión
            </Link>
          )}
        </div>

        <button
          className="btn ghost hamburger"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Menú"
        >
          ≡
        </button>
      </nav>

      <div
        className={`av-mobile-backdrop${menuOpen ? " open" : ""}`}
        onClick={closeMenu}
      />

      <aside className={`av-mobile-panel${menuOpen ? " open" : ""}`}>
        <div
          className="pixel neon-cyan"
          style={{ fontSize: 11, marginBottom: 16 }}
        >
          MENÚ
        </div>
        <Link
          href="/"
          className={isActive("/") ? "active" : ""}
          onClick={closeMenu}
        >
          Inicio
        </Link>
        <Link
          href="/biblioteca"
          className={isActive("/biblioteca") ? "active" : ""}
          onClick={closeMenu}
        >
          Biblioteca
        </Link>
        <Link
          href="/acerca"
          className={isActive("/acerca") ? "active" : ""}
          onClick={closeMenu}
        >
          Acerca de
        </Link>
        <Link
          href="/salon"
          className={isActive("/salon") ? "active" : ""}
          onClick={closeMenu}
        >
          Salón de la Fama
        </Link>
        <Link
          href="/auth"
          className={isActive("/auth") ? "active" : ""}
          onClick={closeMenu}
        >
          {user ? "Cuenta" : "Iniciar Sesión"}
        </Link>
        <div style={{ flex: 1 }} />
        <div
          className="pixel"
          style={{
            fontSize: 9,
            color: "var(--ink-faint)",
            letterSpacing: "0.16em",
          }}
        >
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}
