import type { WeatherIconKey } from "../types/weather";

export const statusIconFile = {
  safe: "assets/icons/linea/arrows/circle-check.svg",
  caution: "assets/icons/linea/arrows/exclamation.svg",
  danger: "assets/icons/linea/music/stop-button.svg",
} as const;

export const weatherIconFile: Record<WeatherIconKey, string> = {
  sun: "assets/icons/linea/weather/sun.svg",
  cloud: "assets/icons/linea/weather/cloud.svg",
  rain: "assets/icons/linea/weather/rain.svg",
  fog: "assets/icons/linea/weather/fog.svg",
  wind: "assets/icons/linea/weather/wind.svg",
  storm: "assets/icons/linea/weather/storm-sun.svg",
  snow: "assets/icons/linea/weather/snow.svg",
  ice: "assets/icons/linea/weather/snowflake.svg",
};

export const barIconFile = {
  home: "assets/icons/linea/basic/home.svg",
  warnings: "assets/icons/linea/arrows/exclamation.svg",
  weather: "assets/icons/linea/weather/sun.svg",
  radio: "assets/icons/linea/music/radio-portable.svg",
  fuel: "assets/icons/maki/fuel.svg",
  products: "assets/icons/linea/ecommerce/cart.svg",
  day: "assets/icons/linea/weather/sun.svg",
  night: "assets/icons/linea/weather/moon.svg",
  previous: "assets/icons/linea/arrows/left.svg",
  next: "assets/icons/linea/arrows/right.svg",
} as const;
