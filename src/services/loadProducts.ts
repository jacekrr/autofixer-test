import type { Product } from "../types/product";
import rawProducts from "../mocks/products.json";
import { isRecord, readString } from "./mockJson";

const filePath = "src/mocks/products.json";

function readProduct(value: unknown): Product {
  if (!isRecord(value)) {
    throw new Error(`${filePath}: produkt musi być obiektem`);
  }
  return {
    id: readString(value, "id", filePath),
    name: readString(value, "name", filePath),
    iconFile: readString(value, "iconFile", filePath),
  };
}

export function loadProducts(): readonly Product[] {
  if (!Array.isArray(rawProducts) || rawProducts.length === 0) {
    throw new Error(`${filePath}: katalog produktów jest pusty`);
  }
  return rawProducts.map(readProduct);
}
