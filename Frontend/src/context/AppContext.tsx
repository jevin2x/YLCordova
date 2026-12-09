import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ApiError, api, getToken, setToken } from "../lib/api";

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  role: "campaigner" | "volunteer";
  birthday: string;
  photo: string | null;
  createdAt: number;
};

type BootstrapState = { user: User };
export type AuthResult = { ok: boolean; error?: string };

type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  role: "campaigner" | "volunteer";
  birthday: string;
  password: string;
};

type ProfilePatch = {
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  birthday: string;
  role: "campaigner" | "volunteer";
  password?: string;
};

type ContextValue = {
  ready: boolean;
  authenticated: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updatePhoto: (photo: string | null) => Promise<AuthResult>;
  updateProfile: (patch: ProfilePatch) => Promise<AuthResult>;
};

const AppContext = createContext<ContextValue | null>(null);

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BootstrapState | null>(null);
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean>(() => Boolean(getToken()));

  const clear = useCallback(() => {
    setState(null);
    setAuthenticated(false);
  }, []);

  const load = useCallback(async () => {
    if (!getToken()) {
      setReady(true);
      return;
    }
    setReady(false);
    try {
      const next = await api<BootstrapState>("/bootstrap");
      setState(next);
      setAuthenticated(true);
    } catch {
      setToken(null);
      clear();
    } finally {
      setReady(true);
    }
  }, [clear]);

  useEffect(() => { void load(); }, [load]);

  const begin = useCallback((token: string, user: User) => {
    setToken(token);
    setState({ user });
    setAuthenticated(true);
    void load();
  }, [load]);

  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const res = await api<{ token: string; user: User }>("/login", { method: "POST", body: { login: email, password } });
      begin(res.token, res.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorMessage(error, "Could not log in.") };
    }
  }, [begin]);

  const register = useCallback(async (input: RegisterInput): Promise<AuthResult> => {
    try {
      await api<{ token: string; user: User }>("/register", { method: "POST", body: input });
      setToken(null);
      setState(null);
      setAuthenticated(false);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorMessage(error, "Could not create the account.") };
    }
  }, []);

  const logout = useCallback(async () => {
    try { await api("/logout", { method: "POST" }); } catch { /* ignore */ }
    setToken(null);
    clear();
    setReady(true);
  }, [clear]);

  const updatePhoto = useCallback(async (photo: string | null): Promise<AuthResult> => {
    try {
      const next = await api<BootstrapState>("/profile", { method: "PUT", body: { photo } });
      setState(next);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorMessage(error, "Could not update photo.") };
    }
  }, []);

  const updateProfile = useCallback(async (patch: ProfilePatch): Promise<AuthResult> => {
    try {
      const next = await api<BootstrapState>("/profile", { method: "PUT", body: patch });
      setState(next);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorMessage(error, "Could not update profile.") };
    }
  }, []);

  const value = useMemo<ContextValue>(
    () => ({ ready, authenticated, user: state?.user ?? null, login, register, logout, updatePhoto, updateProfile }),
    [ready, authenticated, state, login, register, logout, updatePhoto, updateProfile]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used within AppProvider");
  return value;
}
