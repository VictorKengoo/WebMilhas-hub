import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  apiFetch,
  apiJson,
  getStoredToken,
  setStoredToken,
  getAppMode,
  setAppMode as persistMode,
} from "../lib/api";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  display_name: string | null;
  preferred_mode?: string;
  lances_balance?: number;
} | null;

type Me = { user: { id: string; email: string } | null; profile: Profile };

type AuthContextType = {
  ready: boolean;
  user: { id: string; email: string } | null;
  profile: Profile;
  mode: "buyer" | "seller";
  setMode: (m: "buyer" | "seller") => void;
  refreshMe: () => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<Profile>(null);
  const [mode, setModeState] = useState<"buyer" | "seller">("buyer");

  const refreshMe = useCallback(async () => {
    const token = await getStoredToken();
    if (!token) {
      setUser(null);
      setProfile(null);
      return;
    }
    const res = await apiFetch("/auth/me");
    const data = await apiJson<Me>(res);
    if (data?.user) {
      setUser(data.user);
      setProfile(data.profile as Profile);
    } else {
      setUser(null);
      setProfile(null);
    }
  }, []);

  const setMode = useCallback(async (m: "buyer" | "seller") => {
    setModeState(m);
    await persistMode(m);
  }, []);

  useEffect(() => {
    (async () => {
      await getAppMode().then(setModeState);
      await refreshMe();
      setReady(true);
    })();
  }, [refreshMe]);

  const logout = useCallback(async () => {
    await apiFetch("/auth/signout", { method: "POST" });
    await setStoredToken(null);
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <Ctx.Provider
      value={{
        ready,
        user,
        profile,
        mode,
        setMode,
        refreshMe,
        logout,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const x = useContext(Ctx);
  if (!x) throw new Error("useAuth outside AuthProvider");
  return x;
}
