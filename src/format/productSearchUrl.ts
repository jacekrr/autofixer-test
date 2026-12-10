export function productSearchUrl(productName: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(productName)}`;
}
