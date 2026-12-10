import type { DrivingSafety } from "./safety";

export type IssueSeverity = "attention" | "critical";

export interface VehicleIssue {
  id: string;
  severity: IssueSeverity;
  title: string;
  description: string;
  relatedProductId: string | null;
}

export interface VehicleCondition {
  safety: DrivingSafety;
  issues: readonly VehicleIssue[];
}

export interface VehicleStatusView {
  safety: DrivingSafety;
  word: string;
  iconFile: string;
}
