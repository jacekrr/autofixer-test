import type { Product } from "../types/product";
import type { VehicleIssue } from "../types/vehicle";
import { findProductIndex } from "./findProductIndex";

export function purchaseProductId(
  issue: VehicleIssue,
  products: readonly Product[],
): string | null {
  if (issue.relatedProductId === null) {
    return null;
  }
  return findProductIndex(products, issue.relatedProductId) >= 0 ? issue.relatedProductId : null;
}
