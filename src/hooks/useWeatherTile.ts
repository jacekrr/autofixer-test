import { useState } from "react";
import { pickWeatherCondition } from "../domain/pickWeatherCondition";
import { loadWeatherConditions } from "../services/loadWeatherConditions";
import { mathRandomSource } from "../services/randomSource";
import type { WeatherCondition } from "../types/weather";

export function useWeatherTile(): WeatherCondition {
  const [condition] = useState<WeatherCondition>(() =>
    pickWeatherCondition(loadWeatherConditions(), mathRandomSource),
  );
  return condition;
}
