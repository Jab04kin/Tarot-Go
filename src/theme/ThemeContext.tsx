import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { getAppTheme, type AppTheme, type ThemeMode } from "./palettes";
import { getThemeMode, setThemeMode } from "../lib/storage";

type ThemeContextValue = {
  theme: AppTheme;
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("light");

  useEffect(() => {
    void getThemeMode().then(setModeState);
  }, []);

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    void setThemeMode(m);
  }, []);

  const theme = useMemo(() => getAppTheme(mode), [mode]);

  const value = useMemo(
    () => ({ theme, mode, setMode }),
    [theme, mode, setMode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
