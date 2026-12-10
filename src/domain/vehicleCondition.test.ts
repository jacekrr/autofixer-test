import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scriptedRandom } from "../test/scriptedRandom";
import type { VehicleIssue } from "../types/vehicle";
import { deriveVehicleSafety } from "./deriveVehicleSafety";
import { rollNextVehicleCondition, rollVehicleCondition, vehicleConditionsMatch } from "./rollVehicleCondition";

function issue(id: string, severity: VehicleIssue["severity"], relatedProductId: string | null = null): VehicleIssue {
  return { id, severity, title: id, description: id, relatedProductId };
}

const catalog = [
  issue("opony", "attention", "opony"),
  issue("klocki", "attention", "klocki"),
  issue("silnik", "critical", null),
  issue("olej", "critical", "olej"),
] as const;

describe("bezpieczeństwo jazdy", () => {
  it("bez usterek oznacza normę", () => {
    assert.equal(deriveVehicleSafety([]), "safe");
  });

  it("sama usterka wymagająca uwagi oznacza jazdę z uwagą", () => {
    assert.equal(deriveVehicleSafety([issue("opony", "attention")]), "caution");
  });

  it("usterka krytyczna oznacza zatrzymanie, także obok lżejszej usterki", () => {
    assert.equal(deriveVehicleSafety([issue("opony", "attention"), issue("olej", "critical")]), "danger");
  });
});

describe("losowanie stanu auta", () => {
  it("poniżej połowy losu daje zielony stan bez usterek", () => {
    const result = rollVehicleCondition(catalog, scriptedRandom([0.49], []));
    assert.equal(result.safety, "safe");
    assert.deepEqual(result.issues, []);
  });

  it("los między połową a 0,8 wybiera jedną usterkę wymagającą uwagi", () => {
    const result = rollVehicleCondition(catalog, scriptedRandom([0.5], [1]));
    assert.equal(result.safety, "caution");
    assert.deepEqual(result.issues.map((item) => item.id), ["klocki"]);
  });

  it("los od 0,8 wybiera jedną usterkę krytyczną", () => {
    const result = rollVehicleCondition(catalog, scriptedRandom([0.8], [0]));
    assert.equal(result.safety, "danger");
    assert.equal(result.issues[0]?.id, "silnik");
    assert.equal(result.issues[0]?.relatedProductId, null);
  });

  it("puste wiadro danej wagi kończy się normą", () => {
    const onlyAttention = [issue("opony", "attention")];
    const result = rollVehicleCondition(onlyAttention, scriptedRandom([0.95], []));
    assert.equal(result.safety, "safe");
    assert.deepEqual(result.issues, []);
  });
});

describe("kolejne losowanie co 30 sekund", () => {
  it("uznaje dwa stany za te same tylko przy tym samym poziomie i tych samych usterkach", () => {
    const left = rollVehicleCondition(catalog, scriptedRandom([0.2], []));
    const right = rollVehicleCondition(catalog, scriptedRandom([0.6], [0]));
    assert.equal(vehicleConditionsMatch(left, left), true);
    assert.equal(vehicleConditionsMatch(left, right), false);
  });

  it("losuje ponownie, gdy wynik jest taki sam, ale trzeci taki sam wynik zostawia", () => {
    const current = rollVehicleCondition(catalog, scriptedRandom([0.1], []));
    const random = scriptedRandom([0.1, 0.2, 0.3], []);
    const next = rollNextVehicleCondition(catalog, current, random);
    assert.equal(next.safety, "safe");
    assert.deepEqual(next.issues, []);
  });

  it("przerywa powtórki, gdy drugi wynik jest inny", () => {
    const current = rollVehicleCondition(catalog, scriptedRandom([0.1], []));
    const next = rollNextVehicleCondition(catalog, current, scriptedRandom([0.1, 0.6], [0]));
    assert.equal(next.safety, "caution");
    assert.equal(next.issues[0]?.id, "opony");
  });
});
