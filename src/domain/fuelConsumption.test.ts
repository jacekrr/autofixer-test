import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scriptedRandom } from "../test/scriptedRandom";
import { createFuelConsumptionSeries, fuelValueToRatio } from "./createFuelConsumptionSeries";

describe("zużycie paliwa", () => {
  it("tworzy osiem odcinków od 1 do 8", () => {
    const series = createFuelConsumptionSeries(scriptedRandom([], [0, 40, 80, 10, 20, 30, 50, 70]));
    assert.deepEqual(
      series.map((point) => point.segmentNumber),
      [1, 2, 3, 4, 5, 6, 7, 8],
    );
  });

  it("trzyma zużycie między 4,0 a 12,0 litra na 100 km", () => {
    const series = createFuelConsumptionSeries(scriptedRandom([], [0, 80, 40, 1, 79, 15, 60, 25]));
    for (const point of series) {
      assert.ok(point.litersPer100Km >= 4);
      assert.ok(point.litersPer100Km <= 12);
      assert.equal(Math.round(point.litersPer100Km * 10), point.litersPer100Km * 10);
    }
    assert.equal(series[0]?.litersPer100Km, 4);
    assert.equal(series[1]?.litersPer100Km, 12);
    assert.equal(series[2]?.litersPer100Km, 8);
  });

  it("przelicza litry na pozycję wykresu i obcina wartości spoza skali", () => {
    assert.equal(fuelValueToRatio(4), 0);
    assert.equal(fuelValueToRatio(8), 0.5);
    assert.equal(fuelValueToRatio(12), 1);
    assert.equal(fuelValueToRatio(0), 0);
    assert.equal(fuelValueToRatio(20), 1);
  });
});
