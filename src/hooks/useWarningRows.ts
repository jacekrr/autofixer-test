import { useMemo } from "react";
import { purchaseProductId } from "../domain/purchaseProductId";
import { loadProducts } from "../services/loadProducts";
import type { VehicleCondition } from "../types/vehicle";

export interface WarningRow {
  id: string;
  title: string;
  description: string;
  productId: string | null;
}

export function useWarningRows(condition: VehicleCondition): readonly WarningRow[] {
  const products = useMemo(() => loadProducts(), []);
  return useMemo(
    () =>
      condition.issues.map((issue) => ({
        id: issue.id,
        title: issue.title,
        description: issue.description,
        productId: purchaseProductId(issue, products),
      })),
    [condition, products],
  );
}
