import type { DrivingSafety } from "../types/safety";
import type { VehicleIssue } from "../types/vehicle";

export function deriveVehicleSafety(issues: readonly VehicleIssue[]): DrivingSafety {
  if (issues.length === 0) {
    return "safe";
  }
  if (issues.some((issue) => issue.severity === "critical")) {
    return "danger";
  }
  return "caution";
}
