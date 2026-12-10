import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { dayTheme } from "./dayTheme";
import { nightTheme } from "./nightTheme";
import type { AppTheme } from "../types/theme";

interface ThemeContextValue {
  theme: AppTheme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<AppTheme>(nightTheme);
  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      toggleTheme: () => {
        setTheme((current) => (current.id === "night" ? dayTheme : nightTheme));
      },
    }),
    [theme],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (value === null) {
    throw new Error("Motyw jest dostępny tylko wewnątrz ThemeProvider");
  }
  return value;
}
