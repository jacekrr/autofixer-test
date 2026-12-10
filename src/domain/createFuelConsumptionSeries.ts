import type { FuelPoint } from "../types/fuel";
import type { RandomSource } from "../types/random";

const pointCount = 8;
const minimumTenths = 40;
const maximumTenths = 120;

export function createFuelConsumptionSeries(random: RandomSource): readonly FuelPoint[] {
  const span = maximumTenths - minimumTenths;
  return Array.from({ length: pointCount }, (_, index) => ({
    segmentNumber: index + 1,
    litersPer100Km: (minimumTenths + random.nextInt(span + 1)) / 10,
  }));
}

export function fuelValueToRatio(litersPer100Km: number): number {
  const raw = (litersPer100Km - 4) / 8;
  if (raw < 0) {
    return 0;
  }
  if (raw > 1) {
    return 1;
  }
  return raw;
}
