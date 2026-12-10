import type { RandomSource } from "../types/random";
import type { VehicleCondition, VehicleIssue } from "../types/vehicle";
import { deriveVehicleSafety } from "./deriveVehicleSafety";

function pickOne(issues: readonly VehicleIssue[], random: RandomSource): VehicleIssue | null {
  if (issues.length === 0) {
    return null;
  }
  const picked = issues[random.nextInt(issues.length)];
  return picked ?? null;
}

export function rollVehicleCondition(
  issues: readonly VehicleIssue[],
  random: RandomSource,
): VehicleCondition {
  const attention = issues.filter((issue) => issue.severity === "attention");
  const critical = issues.filter((issue) => issue.severity === "critical");
  const roll = random.next();
  const picked = roll < 0.5 ? null : roll < 0.8 ? pickOne(attention, random) : pickOne(critical, random);
  const selected = picked === null ? [] : [picked];
  return {
    safety: deriveVehicleSafety(selected),
    issues: selected,
  };
}

export function vehicleConditionsMatch(left: VehicleCondition, right: VehicleCondition): boolean {
  if (left.safety !== right.safety || left.issues.length !== right.issues.length) {
    return false;
  }
  return left.issues.every((issue, index) => issue.id === right.issues[index]?.id);
}

export function rollNextVehicleCondition(
  issues: readonly VehicleIssue[],
  current: VehicleCondition,
  random: RandomSource,
): VehicleCondition {
  let next = rollVehicleCondition(issues, random);
  for (let extra = 0; extra < 2 && vehicleConditionsMatch(current, next); extra += 1) {
    next = rollVehicleCondition(issues, random);
  }
  return next;
}
