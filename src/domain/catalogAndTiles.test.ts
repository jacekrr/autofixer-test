import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scriptedRandom } from "../test/scriptedRandom";
import type { Product } from "../types/product";
import type { RadioStation } from "../types/radio";
import type { WeatherCondition } from "../types/weather";
import type { VehicleIssue } from "../types/vehicle";
import { cycleIndex } from "./cycleIndex";
import { findProductIndex } from "./findProductIndex";
import { nextContentTile } from "./nextContentTile";
import { pickRadioPlayback } from "./pickRadioPlayback";
import { pickWeatherCondition } from "./pickWeatherCondition";
import { purchaseProductId } from "./purchaseProductId";

const products: readonly Product[] = [
  { id: "klocki", name: "Klocki hamulcowe", iconFile: "klocki.svg" },
  { id: "olej", name: "Olej silnikowy", iconFile: "olej.svg" },
];

const stations: readonly RadioStation[] = [
  { id: "trasa", name: "Trasa FM", programs: ["Poranny przejazd", "Muzyka na szosę"] },
  { id: "miasto", name: "Miasto 88", programs: ["Serwis miejski"] },
];

const weather: readonly WeatherCondition[] = [
  { id: "slonce", label: "Słońce", icon: "sun", safety: "safe", hazardNote: null },
  { id: "deszcz", label: "Deszcz", icon: "rain", safety: "caution", hazardNote: "Śliska nawierzchnia" },
];

describe("przewijanie katalogu", () => {
  it("idzie do przodu i zawija się na początek", () => {
    assert.equal(cycleIndex(0, 3, 1), 1);
    assert.equal(cycleIndex(2, 3, 1), 0);
  });

  it("idzie do tyłu i zawija się na koniec", () => {
    assert.equal(cycleIndex(0, 3, -1), 2);
  });

  it("nie przewija pustej listy", () => {
    assert.throws(() => cycleIndex(0, 0, 1), /pusta/);
  });
});

describe("następny kafelek po przesunięciu w górę", () => {
  it("z ekranu głównego przy normie pomija usterki i otwiera pogodę", () => {
    assert.equal(nextContentTile("home", "safe"), "weather");
  });

  it("z ekranu głównego przy uwadze otwiera usterki", () => {
    assert.equal(nextContentTile("home", "caution"), "warnings");
  });

  it("po produktach przy normie wraca do pogody", () => {
    assert.equal(nextContentTile("products", "safe"), "weather");
  });

  it("po produktach przy awarii wraca do usterek", () => {
    assert.equal(nextContentTile("products", "danger"), "warnings");
  });

  it("po radiu otwiera zużycie paliwa", () => {
    assert.equal(nextContentTile("radio", "safe"), "fuel");
  });
});

describe("zakup części powiązanej z usterką", () => {
  it("zwraca produkt, który jest w katalogu", () => {
    const issue: VehicleIssue = {
      id: "klocki-hamulcowe",
      severity: "attention",
      title: "Klocki",
      description: "Zużyte",
      relatedProductId: "klocki",
    };
    assert.equal(purchaseProductId(issue, products), "klocki");
    assert.equal(findProductIndex(products, "klocki"), 0);
  });

  it("nie proponuje zakupu, gdy usterka nie ma produktu albo produktu nie ma w katalogu", () => {
    const withoutProduct: VehicleIssue = {
      id: "silnik",
      severity: "critical",
      title: "Silnik",
      description: "Awaria",
      relatedProductId: null,
    };
    const missingProduct: VehicleIssue = { ...withoutProduct, relatedProductId: "nie-ma" };
    assert.equal(purchaseProductId(withoutProduct, products), null);
    assert.equal(purchaseProductId(missingProduct, products), null);
    assert.equal(findProductIndex(products, "nie-ma"), -1);
  });
});

describe("losowanie pogody i radia przy otwarciu kafelka", () => {
  it("wybiera warunek pogody wskazany przez los", () => {
    const picked = pickWeatherCondition(weather, scriptedRandom([], [1]));
    assert.equal(picked.id, "deszcz");
    assert.equal(picked.hazardNote, "Śliska nawierzchnia");
  });

  it("nie losuje pogody z pustego katalogu", () => {
    assert.throws(() => pickWeatherCondition([], scriptedRandom([], [])), /pusty/);
  });

  it("przy podanym numerze stacji losuje tylko program tej stacji", () => {
    const playback = pickRadioPlayback(stations, scriptedRandom([], [1]), 0);
    assert.deepEqual(playback, {
      stationName: "Trasa FM",
      programName: "Muzyka na szosę",
      stationIndex: 0,
    });
  });

  it("odrzuca pusty katalog stacji i stację bez programu", () => {
    assert.throws(() => pickRadioPlayback([], scriptedRandom([], [])), /pusty/);
    assert.throws(
      () => pickRadioPlayback([{ id: "pusta", name: "Pusta", programs: [] }], scriptedRandom([], []), 0),
      /programu/,
    );
  });
});
