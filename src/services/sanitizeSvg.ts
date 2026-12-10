function decodeNumericEntity(hex: string | undefined, decimal: string | undefined): string {
  const code = hex !== undefined ? Number.parseInt(hex, 16) : Number.parseInt(decimal ?? "", 10);
  if (!Number.isFinite(code) || code <= 0) {
    return " ";
  }
  if (code === 9 || code === 10 || code === 13 || code === 32) {
    return " ";
  }
  if (code >= 32 && code <= 0xfffd) {
    return String.fromCodePoint(code);
  }
  return " ";
}

export function sanitizeSvgMarkup(xml: string): string {
  const decoded = xml.replace(
    /&#x([0-9a-fA-F]+);|&#([0-9]+);/g,
    (_match, hex: string | undefined, decimal: string | undefined) => decodeNumericEntity(hex, decimal),
  );
  return decoded.replace(/&[a-zA-Z]+;|&/g, " ");
}
