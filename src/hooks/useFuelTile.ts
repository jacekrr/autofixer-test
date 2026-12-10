import { useState } from "react";
import { createFuelConsumptionSeries } from "../domain/createFuelConsumptionSeries";
import { mathRandomSource } from "../services/randomSource";
import type { FuelPoint } from "../types/fuel";

export function useFuelTile(): readonly FuelPoint[] {
  const [points] = useState<readonly FuelPoint[]>(() =>
    createFuelConsumptionSeries(mathRandomSource),
  );
  return points;
}
