import type { DrivingSafety } from "../types/safety";

export function formatSafetyWord(safety: DrivingSafety): string {
  if (safety === "safe") {
    return "Norma";
  }
  if (safety === "caution") {
    return "Uwaga";
  }
  return "Stop";
}
