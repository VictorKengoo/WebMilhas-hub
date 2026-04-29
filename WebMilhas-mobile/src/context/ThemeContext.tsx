import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colors as colorsLight } from "../theme/colors";

const STORAGE_KEY = "webmilhas_theme_is_dark";

export const colorsDark = {
  background: "#0c0e12",
  foreground: "#f1f5f9",
  card: "#161b22",
  primary: "#38bdf8",
  primaryForeground: "#0c0e12",
  accent: "#0ea5e9",
  muted: "#1e2530",
  mutedForeground: "#94a3b8",
  border: "#2a3140",
  primaryMuted: "rgba(56, 189, 248, 0.12)",
  accentMuted: "rgba(14, 165, 233, 0.1)",
  primaryShadow: "rgba(56, 189, 248, 0.25)",
};

type ThemeCtx = {
  isDark: boolean;
  toggleTheme: () => void;
  setDark: (v: boolean) => void;
  colors: typeof colorsLight;
};

const Ctx = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  /** Padrão: modo escuro. Só fica claro se o usuário salvou explicitamente "0". */
  const [isDark, setIsDark] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      setIsDark(v !== "0");
      setReady(true);
    });
  }, []);

  const setDark = useCallback((v: boolean) => {
    setIsDark(v);
    AsyncStorage.setItem(STORAGE_KEY, v ? "1" : "0");
  }, []);

  const toggleTheme = useCallback(() => setDark(!isDark), [isDark, setDark]);

  const value: ThemeCtx = {
    isDark,
    toggleTheme,
    setDark,
    colors: isDark ? (colorsDark as typeof colorsLight) : colorsLight,
  };

  if (!ready) {
    return (
      <Ctx.Provider
        value={{
          ...value,
          isDark: true,
          colors: colorsDark as typeof colorsLight,
        }}
      >
        {children}
      </Ctx.Provider>
    );
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme outside ThemeProvider");
  return c;
}
