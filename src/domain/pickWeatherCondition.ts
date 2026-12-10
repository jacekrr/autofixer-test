import type { RandomSource } from "../types/random";
import type { WeatherCondition } from "../types/weather";

export function pickWeatherCondition(
  conditions: readonly WeatherCondition[],
  random: RandomSource,
): WeatherCondition {
  if (conditions.length === 0) {
    throw new Error("Katalog pogody jest pusty");
  }
  const picked = conditions[random.nextInt(conditions.length)];
  if (picked === undefined) {
    throw new Error("Nie udało się wylosować pogody");
  }
  return picked;
}
