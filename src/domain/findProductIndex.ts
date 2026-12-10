import type { Product } from "../types/product";

export function findProductIndex(products: readonly Product[], productId: string): number {
  return products.findIndex((product) => product.id === productId);
}
