import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { statusIconFile } from "../services/iconFiles";
import { formatFuelValue } from "./formatFuelValue";
import { formatSafetyWord } from "./formatSafetyWord";
import { productSearchUrl } from "./productSearchUrl";
import { toVehicleStatusView } from "./toVehicleStatusView";

describe("napisy na ekranie", () => {
  it("nazywa stan auta słowami Norma, Uwaga i Stop", () => {
    assert.equal(formatSafetyWord("safe"), "Norma");
    assert.equal(formatSafetyWord("caution"), "Uwaga");
    assert.equal(formatSafetyWord("danger"), "Stop");
  });

  it("zapisuje zużycie z przecinkiem i jednym miejscem po przecinku", () => {
    assert.equal(formatFuelValue(4.2), "4,2");
    assert.equal(formatFuelValue(12), "12,0");
  });

  it("buduje wyszukiwanie Google z zakodowaną nazwą produktu", () => {
    assert.equal(
      productSearchUrl("Klocki hamulcowe"),
      "https://www.google.com/search?q=Klocki%20hamulcowe",
    );
  });

  it("dla kafelka stanu podaje słowo i ikonę zgodną z poziomem bezpieczeństwa", () => {
    const view = toVehicleStatusView({ safety: "danger", issues: [] });
    assert.equal(view.word, "Stop");
    assert.equal(view.iconFile, statusIconFile.danger);
    assert.equal(view.safety, "danger");
  });
});
