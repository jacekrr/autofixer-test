import { useCallback, useState } from "react";
import { hapticImpactLight, hapticImpactMedium } from "../services/haptics";
import type { ProductOpenContext, TileId } from "../types/tile";

export interface CockpitNavigation {
  desiredTile: TileId;
  productContext: ProductOpenContext | null;
  openTile: (tile: TileId) => void;
  openProductsFor: (productId: string) => void;
  closeToHome: () => void;
}

export function useCockpitNavigation(): CockpitNavigation {
  const [desiredTile, setDesiredTile] = useState<TileId>("home");
  const [productContext, setProductContext] = useState<ProductOpenContext | null>(null);

  const closeToHome = useCallback(() => {
    setDesiredTile((current) => {
      if (current === "home") {
        return current;
      }
      hapticImpactLight();
      return "home";
    });
    setProductContext(null);
  }, []);

  const openTile = useCallback((tile: TileId) => {
    if (tile === "home") {
      closeToHome();
      return;
    }
    setProductContext(null);
    setDesiredTile((current) => {
      if (current === tile) {
        return current;
      }
      hapticImpactMedium();
      return tile;
    });
  }, [closeToHome]);

  const openProductsFor = useCallback((productId: string) => {
    hapticImpactMedium();
    setProductContext({ productId });
    setDesiredTile("products");
  }, []);

  return { desiredTile, productContext, openTile, openProductsFor, closeToHome };
}
