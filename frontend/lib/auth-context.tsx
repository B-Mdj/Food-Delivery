"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { apiFetch } from "./api";
import type { AuthUser } from "./types";

const STORAGE_KEY = "nomnom.auth";

type StoredAuth = {
  token: string;
  user: AuthUser;
};

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  signup: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<{ message: string; resetLink?: string }>;
  resetPassword: (token: string, password: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Hydrating client state from localStorage (an external system) on mount;
    // must run client-only to avoid an SSR/client hydration mismatch.
    /* eslint-disable react-hooks/set-state-in-effect */
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed: StoredAuth = JSON.parse(raw);
        setUser(parsed.user);
        setToken(parsed.token);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    setIsLoading(false);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  function persist(next: StoredAuth | null) {
    if (next) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setUser(next.user);
      setToken(next.token);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
      setUser(null);
      setToken(null);
    }
  }

  async function login(email: string, password: string) {
    const data = await apiFetch<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    persist(data);
    return data.user;
  }

  async function signup(name: string, email: string, password: string) {
    const data = await apiFetch<{ token: string; user: AuthUser }>("/auth/register", {
      method: "POST",
      body: { name, email, password },
    });
    persist(data);
    return data.user;
  }

  function logout() {
    persist(null);
  }

  async function forgotPassword(email: string) {
    return apiFetch<{ message: string; resetLink?: string }>("/auth/forgot-password", {
      method: "POST",
      body: { email },
    });
  }

  async function resetPassword(resetToken: string, password: string) {
    await apiFetch<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: { token: resetToken, password },
    });
  }

  const value: AuthContextValue = {
    user,
    token,
    isLoading,
    login,
    signup,
    logout,
    forgotPassword,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
