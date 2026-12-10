export type ThemeId = "day" | "night";

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  bar: string;
  barActive: string;
  onBar: string;
  safe: string;
  caution: string;
  danger: string;
  onSafety: string;
}

export interface ThemeSpacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
}

export interface ThemeRadius {
  md: number;
  lg: number;
}

export interface ThemeTypography {
  status: number;
  title: number;
  body: number;
  label: number;
}

export interface AppTheme {
  id: ThemeId;
  colors: ThemeColors;
  spacing: ThemeSpacing;
  radius: ThemeRadius;
  touchTarget: number;
  typography: ThemeTypography;
}
