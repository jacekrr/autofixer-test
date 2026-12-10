export interface RandomSource {
  next(): number;
  nextInt(upperExclusive: number): number;
}
