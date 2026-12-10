export type TileId =
  | "home"
  | "warnings"
  | "weather"
  | "radio"
  | "fuel"
  | "products";

export interface ProductOpenContext {
  productId: string;
}
