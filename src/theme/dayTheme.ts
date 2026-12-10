import type { AppTheme } from "../types/theme";

export const dayTheme: AppTheme = {
  id: "day",
  colors: {
    background: "#F4F6F8",
    surface: "#FFFFFF",
    text: "#12161A",
    textMuted: "#5C6770",
    bar: "#E6EBEF",
    barActive: "#D0D7DE",
    onBar: "#12161A",
    safe: "#157A3E",
    caution: "#C45E00",
    danger: "#B42318",
    onSafety: "#FFFFFF",
  },
  spacing: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    md: 16,
    lg: 24,
  },
  touchTarget: 56,
  typography: {
    status: 72,
    title: 40,
    body: 24,
    label: 18,
  },
};
