import type { IssueSeverity, VehicleIssue } from "../types/vehicle";
import rawIssues from "../mocks/vehicle-issues.json";
import { isRecord, readString } from "./mockJson";

const filePath = "src/mocks/vehicle-issues.json";

function readSeverity(value: unknown): IssueSeverity {
  if (value === "attention" || value === "critical") {
    return value;
  }
  throw new Error(`${filePath}: waga usterki musi być attention albo critical`);
}

function readRelatedProductId(value: unknown): string | null {
  if (value === null) {
    return null;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }
  throw new Error(`${filePath}: relatedProductId musi być tekstem albo null`);
}

function readIssue(value: unknown): VehicleIssue {
  if (!isRecord(value)) {
    throw new Error(`${filePath}: usterka musi być obiektem`);
  }
  return {
    id: readString(value, "id", filePath),
    severity: readSeverity(value.severity),
    title: readString(value, "title", filePath),
    description: readString(value, "description", filePath),
    relatedProductId: readRelatedProductId(value.relatedProductId),
  };
}

export function loadVehicleIssues(): readonly VehicleIssue[] {
  if (!Array.isArray(rawIssues) || rawIssues.length === 0) {
    throw new Error(`${filePath}: katalog usterek jest pusty`);
  }
  return rawIssues.map(readIssue);
}
