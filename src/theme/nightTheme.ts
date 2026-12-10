import type { AppTheme } from "../types/theme";

export const nightTheme: AppTheme = {
  id: "night",
  colors: {
    background: "#0E1114",
    surface: "#1A1F24",
    text: "#F4F7F8",
    textMuted: "#A8B0B6",
    bar: "#12161A",
    barActive: "#2A343C",
    onBar: "#F4F7F8",
    safe: "#1F8A4C",
    caution: "#E07A1F",
    danger: "#D64545",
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
