"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type User = { name: string } | null;

export type SavedScore = {
  game: string;
  score: number;
  name: string;
  at: number;
};

type UserContextType = {
  user: User;
  login: (u: User) => void;
  signOut: () => void;
  scores: SavedScore[];
  saveScore: (s: SavedScore) => void;
};

const UserContext = createContext<UserContextType | null>(null);

function loadUser(): User {
  try {
    const raw = localStorage.getItem("av_user");
    if (raw) return JSON.parse(raw) as User;
  } catch { /* ignore */ }
  return null;
}

function loadScores(): SavedScore[] {
  try {
    const raw = localStorage.getItem("av_scores");
    if (raw) return JSON.parse(raw) as SavedScore[];
  } catch { /* ignore */ }
  return [];
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(() => {
    if (typeof window === "undefined") return null;
    return loadUser();
  });
  const [scores, setScores] = useState<SavedScore[]>(() => {
    if (typeof window === "undefined") return [];
    return loadScores();
  });

  const login = useCallback((u: User) => {
    setUser(u);
    try { localStorage.setItem("av_user", JSON.stringify(u)); } catch { /* ignore */ }
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    try { localStorage.removeItem("av_user"); } catch { /* ignore */ }
  }, []);

  const saveScore = useCallback((s: SavedScore) => {
    setScores((prev) => {
      const next = [...prev, s];
      try { localStorage.setItem("av_scores", JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  return (
    <UserContext.Provider value={{ user, login, signOut, scores, saveScore }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextType {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
