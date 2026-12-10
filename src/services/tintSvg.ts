import { iconMarkup } from "./iconMarkup";
import { sanitizeSvgMarkup } from "./sanitizeSvg";

export function readIconMarkup(iconFile: string): string {
  const markup = iconMarkup[iconFile];
  if (markup === undefined) {
    throw new Error(`Brak ikony: ${iconFile}`);
  }
  return sanitizeSvgMarkup(markup);
}

export function tintSvg(xml: string, color: string): string {
  const stroked = xml.replaceAll('stroke="#000"', `stroke="${color}"`);
  if (stroked.includes("fill=")) {
    return stroked;
  }
  return stroked.replace("<svg", `<svg fill="${color}"`);
}
