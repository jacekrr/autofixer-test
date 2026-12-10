import type { RandomSource } from "../types/random";

export function scriptedRandom(nextValues: readonly number[], intValues: readonly number[]): RandomSource {
  let nextIndex = 0;
  let intIndex = 0;
  return {
    next(): number {
      const value = nextValues[nextIndex];
      nextIndex += 1;
      if (value === undefined) {
        throw new Error("Testowe źródło losowe nie ma kolejnej liczby z zakresu 0–1");
      }
      return value;
    },
    nextInt(upperExclusive: number): number {
      const value = intValues[intIndex];
      intIndex += 1;
      if (value === undefined) {
        throw new Error("Testowe źródło losowe nie ma kolejnej liczby całkowitej");
      }
      if (value < 0 || value >= upperExclusive) {
        throw new Error("Testowa liczba całkowita jest poza zakresem katalogu");
      }
      return value;
    },
  };
}
