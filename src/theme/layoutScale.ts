export interface LayoutScale {
  statusFontSize: number;
  contentPadding: number;
}

export function layoutScale(width: number, height: number): LayoutScale {
  const shortSide = Math.min(width, height);
  if (shortSide < 360) {
    return { statusFontSize: 56, contentPadding: 16 };
  }
  if (width >= 700 && width > height) {
    return { statusFontSize: 96, contentPadding: 32 };
  }
  return { statusFontSize: 72, contentPadding: 24 };
}
