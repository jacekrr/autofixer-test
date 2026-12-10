import { useCallback, useEffect, useMemo, useState } from "react";
import { cycleIndex } from "../domain/cycleIndex";
import { findProductIndex } from "../domain/findProductIndex";
import { loadProducts } from "../services/loadProducts";
import { mathRandomSource } from "../services/randomSource";
import type { Product } from "../types/product";

export interface ProductTileState {
  product: Product;
  go: (direction: -1 | 1) => void;
}

function startingIndex(products: readonly Product[], pinnedProductId: string | null): number {
  if (products.length === 0) {
    throw new Error("Katalog produktów jest pusty");
  }
  if (pinnedProductId !== null) {
    const found = findProductIndex(products, pinnedProductId);
    return found >= 0 ? found : 0;
  }
  return mathRandomSource.nextInt(products.length);
}

export function useProductTile(pinnedProductId: string | null): ProductTileState {
  const products = useMemo(() => loadProducts(), []);
  const [index, setIndex] = useState(() => startingIndex(products, pinnedProductId));

  useEffect(() => {
    if (pinnedProductId === null) {
      return;
    }
    const found = findProductIndex(products, pinnedProductId);
    if (found >= 0) {
      setIndex(found);
    }
  }, [pinnedProductId, products]);

  const product = products[index];
  if (product === undefined) {
    throw new Error("Wybrany produkt nie istnieje w katalogu");
  }

  const go = useCallback(
    (direction: -1 | 1) => {
      setIndex((current) => cycleIndex(current, products.length, direction));
    },
    [products.length],
  );

  return { product, go };
}
