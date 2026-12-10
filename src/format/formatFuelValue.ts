export function formatFuelValue(litersPer100Km: number): string {
  return litersPer100Km.toFixed(1).replace(".", ",");
}
