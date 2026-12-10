import type { RandomSource } from "../types/random";

export const mathRandomSource: RandomSource = {
  next(): number {
    return Math.random();
  },
  nextInt(upperExclusive: number): number {
    if (!Number.isInteger(upperExclusive) || upperExclusive <= 0) {
      throw new Error("Górna granica losowania musi być dodatnią liczbą całkowitą");
    }
    return Math.floor(Math.random() * upperExclusive);
  },
};
