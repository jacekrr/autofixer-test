import type { DrivingSafety } from "../types/safety";
import type { TileId } from "../types/tile";

const contentTiles: readonly TileId[] = ["warnings", "weather", "radio", "fuel", "products"];

export function nextContentTile(current: TileId, safety: DrivingSafety): TileId {
  const order = safety === "safe" ? contentTiles.filter((tile) => tile !== "warnings") : contentTiles;
  const first = order[0] ?? "weather";
  const index = order.indexOf(current);
  if (index < 0) {
    return first;
  }
  return order[(index + 1) % order.length] ?? first;
}
