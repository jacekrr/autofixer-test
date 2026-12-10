import type { AppTheme } from "../types/theme";
import type { DrivingSafety } from "../types/safety";

export function safetyColor(theme: AppTheme, safety: DrivingSafety): string {
  if (safety === "safe") {
    return theme.colors.safe;
  }
  if (safety === "caution") {
    return theme.colors.caution;
  }
  return theme.colors.danger;
}
