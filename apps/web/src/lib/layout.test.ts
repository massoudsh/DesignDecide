import { describe, expect, it } from "vitest";
import { evaluateLayoutFit } from "./layout";
import type { ScenarioItem } from "./types";

const sofa: ScenarioItem = {
  category: "مبلمان",
  label: "مبل",
  quantity: 1,
  product: { id: "s", name: "مبل", category: "مبلمان", tier: "STANDARD", priceToman: 1, widthCm: 200, depthCm: 90 },
};
const rug: ScenarioItem = {
  category: "فرش",
  label: "فرش",
  quantity: 1,
  product: { id: "r", name: "فرش", category: "فرش", tier: "STANDARD", priceToman: 1, widthCm: 200, depthCm: 300 },
};

describe("layout fit", () => {
  it("reports unknown without room dimensions", () => {
    expect(evaluateLayoutFit([sofa], {}).status).toBe("unknown");
  });

  it("fits a small sofa in a large room", () => {
    const fit = evaluateLayoutFit([sofa], { widthM: 6, lengthM: 7 });
    expect(fit.status).toBe("fits");
    expect(fit.roomAreaSqm).toBe(42);
  });

  it("flags a room too small for the items", () => {
    const fit = evaluateLayoutFit([sofa, rug, { ...sofa, quantity: 3 }], { widthM: 2.5, lengthM: 3 });
    expect(fit.status).toBe("overflow");
    expect(fit.message).toContain("بیشتر است");
  });

  it("marks preserved items as not consuming floor area", () => {
    const fit = evaluateLayoutFit([{ ...sofa, preserved: true }], { widthM: 3, lengthM: 3 });
    expect(fit.usedAreaSqm).toBe(0);
  });

  it("falls back to areaSqm when dimensions are missing", () => {
    expect(evaluateLayoutFit([sofa], {}, 30).roomAreaSqm).toBe(30);
  });
});
