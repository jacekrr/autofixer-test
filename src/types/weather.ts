import type { DrivingSafety } from "./safety";

export type WeatherIconKey =
  | "sun"
  | "cloud"
  | "rain"
  | "fog"
  | "wind"
  | "storm"
  | "snow"
  | "ice";

export interface WeatherCondition {
  id: string;
  label: string;
  icon: WeatherIconKey;
  safety: DrivingSafety;
  hazardNote: string | null;
}
