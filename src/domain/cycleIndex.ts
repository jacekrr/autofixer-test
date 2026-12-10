export function cycleIndex(current: number, length: number, direction: -1 | 1): number {
  if (length <= 0) {
    throw new Error("Lista do przewijania jest pusta");
  }
  const wrapped = (current + direction) % length;
  return wrapped < 0 ? wrapped + length : wrapped;
}
