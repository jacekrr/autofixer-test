import type { WeatherCondition, WeatherIconKey } from "../types/weather";
import rawConditions from "../mocks/weather-conditions.json";
import { isRecord, readString } from "./mockJson";

const filePath = "src/mocks/weather-conditions.json";

const weatherIcons: readonly WeatherIconKey[] = [
  "sun",
  "cloud",
  "rain",
  "fog",
  "wind",
  "storm",
  "snow",
  "ice",
];

function isWeatherIcon(value: unknown): value is WeatherIconKey {
  return typeof value === "string" && weatherIcons.some((icon) => icon === value);
}

function readIcon(value: unknown): WeatherIconKey {
  if (isWeatherIcon(value)) {
    return value;
  }
  throw new Error(`${filePath}: nieznana ikona pogody`);
}

function isSafety(value: unknown): value is WeatherCondition["safety"] {
  return value === "safe" || value === "caution" || value === "danger";
}

function readHazard(value: unknown): string | null {
  if (value === null) {
    return null;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }
  throw new Error(`${filePath}: hazardNote musi być tekstem albo null`);
}

function readCondition(value: unknown): WeatherCondition {
  if (!isRecord(value)) {
    throw new Error(`${filePath}: warunek pogody musi być obiektem`);
  }
  if (!isSafety(value.safety)) {
    throw new Error(`${filePath}: safety musi być safe, caution albo danger`);
  }
  return {
    id: readString(value, "id", filePath),
    label: readString(value, "label", filePath),
    icon: readIcon(value.icon),
    safety: value.safety,
    hazardNote: readHazard(value.hazardNote),
  };
}

export function loadWeatherConditions(): readonly WeatherCondition[] {
  if (!Array.isArray(rawConditions) || rawConditions.length === 0) {
    throw new Error(`${filePath}: katalog pogody jest pusty`);
  }
  return rawConditions.map(readCondition);
}
