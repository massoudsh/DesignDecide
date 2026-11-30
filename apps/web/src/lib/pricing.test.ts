import { describe, expect, it } from "vitest";
import {
  buildProcurementCsv,
  buildProcurementList,
  calculateCostBreakdown,
  compareScenarios,
  evaluateBudgetFit,
} from "./pricing";
import type { CatalogProduct, DesignScenario, ScenarioItem } from "./types";

const sofa: CatalogProduct = {
  id: "sofa-1",
  name: "مبل",
  category: "مبلمان",
  tier: "ECONOMIC",
  priceToman: 10_000_000,
  vendor: "فروشگاه الف",
  leadTimeDays: 7,
  availability: "in_stock",
};
const rug: CatalogProduct = {
  id: "rug-1",
  name: "فرش",
  category: "فرش",
  tier: "ECONOMIC",
  priceToman: 4_000_000,
  vendor: "فروشگاه ب",
};
const looseItem: ScenarioItem = {
  category: "دکور",
  label: "آیتم بدون محصول",
  quantity: 2,
};

function scenario(
  tier: DesignScenario["tier"],
  items: ScenarioItem[]
): DesignScenario {
  return {
    tier,
    title: tier,
    description: "",
    items,
    estimatedCostToman: items.reduce(
      (sum, item) => sum + (item.product?.priceToman ?? 0) * item.quantity,
      0
    ),
  };
}

const economic = scenario("ECONOMIC", [
  { category: "مبلمان", label: sofa.name, quantity: 1, product: sofa },
  { category: "فرش", label: rug.name, quantity: 1, product: rug },
]);
const standard = scenario("STANDARD", [
  { category: "مبلمان", label: sofa.name, quantity: 2, product: sofa },
  { category: "فرش", label: rug.name, quantity: 1, product: rug },
]);
const premium = scenario("PREMIUM", [
  { category: "مبلمان", label: sofa.name, quantity: 4, product: sofa },
  { category: "فرش", label: rug.name, quantity: 2, product: rug },
]);

describe("cost breakdown", () => {
  it("splits goods into delivery, installation and contingency", () => {
    const breakdown = calculateCostBreakdown(economic.items);

    expect(breakdown).toEqual({
      goodsToman: 14_000_000,
      deliveryToman: 560_000,
      installationToman: 1_120_000,
      contingencyToman: 700_000,
      totalToman: 16_380_000,
    });
  });

  it("keeps an empty scenario at zero", () => {
    expect(calculateCostBreakdown([])).toEqual({
      goodsToman: 0,
      deliveryToman: 0,
      installationToman: 0,
      contingencyToman: 0,
      totalToman: 0,
    });
  });
});

describe("budget fit", () => {
  it("is unknown without a budget", () => {
    expect(evaluateBudgetFit(1_000, undefined)).toEqual({ status: "unknown" });
    expect(evaluateBudgetFit(1_000, 0)).toEqual({ status: "unknown" });
  });

  it("reports remaining budget when the total fits", () => {
    expect(evaluateBudgetFit(800, 1_000)).toEqual({
      status: "within",
      budgetMaxToman: 1_000,
      remainingToman: 200,
    });
  });

  it("reports the overrun when the total exceeds the budget", () => {
    expect(evaluateBudgetFit(1_250, 1_000)).toEqual({
      status: "over",
      budgetMaxToman: 1_000,
      overByToman: 250,
    });
  });

  it("treats an exact match as within budget", () => {
    expect(evaluateBudgetFit(1_000, 1_000)).toMatchObject({
      status: "within",
      remainingToman: 0,
    });
  });
});

describe("scenario comparison", () => {
  const scenarios = [economic, standard, premium];

  it("builds a row per category across tiers", () => {
    const comparison = compareScenarios(scenarios);

    expect(comparison.rows).toEqual([
      { category: "مبلمان", pricesToman: { ECONOMIC: 10_000_000, STANDARD: 20_000_000, PREMIUM: 40_000_000 } },
      { category: "فرش", pricesToman: { ECONOMIC: 4_000_000, STANDARD: 4_000_000, PREMIUM: 8_000_000 } },
    ]);
    expect(comparison.totalsToman).toEqual({
      ECONOMIC: 16_380_000,
      STANDARD: 28_080_000,
      PREMIUM: 56_160_000,
    });
  });

  it("recommends the richest tier that still fits the budget", () => {
    const comparison = compareScenarios(scenarios, 30_000_000);

    expect(comparison.recommendedTier).toBe("STANDARD");
    expect(comparison.recommendationReason).toBe("within_budget");
  });

  it("falls back to the cheapest tier when nothing fits", () => {
    const comparison = compareScenarios(scenarios, 1_000);

    expect(comparison.recommendedTier).toBe("ECONOMIC");
    expect(comparison.recommendationReason).toBe("cheapest_over_budget");
  });

  it("recommends the standard tier when no budget is given", () => {
    expect(compareScenarios(scenarios)).toMatchObject({
      recommendedTier: "STANDARD",
      recommendationReason: "balanced",
    });
  });
});

describe("procurement list", () => {
  const withLooseItem = scenario("ECONOMIC", [
    ...economic.items,
    looseItem,
  ]);

  it("groups lines by vendor with subtotals", () => {
    const groups = buildProcurementList(withLooseItem);

    expect(groups.map((group) => group.vendor)).toEqual([
      "بدون تأمین‌کنندهٔ ثبت‌شده",
      "فروشگاه الف",
      "فروشگاه ب",
    ]);
    const furniture = groups.find((group) => group.vendor === "فروشگاه الف");
    expect(furniture?.lines[0]).toMatchObject({
      productName: "مبل",
      quantity: 1,
      unitPriceToman: 10_000_000,
      lineTotalToman: 10_000_000,
      leadTimeDays: 7,
      availability: "in_stock",
    });
    expect(furniture?.subtotalToman).toBe(10_000_000);
    expect(groups.find((group) => group.vendor === "بدون تأمین‌کنندهٔ ثبت‌شده")?.subtotalToman).toBe(0);
  });

  it("writes a CSV with a header and escaped cells", () => {
    const csv = buildProcurementCsv(
      buildProcurementList(
        scenario("ECONOMIC", [
          { category: "مبلمان", label: "مبل", quantity: 1, product: { ...sofa, name: 'مبل "لوکس", بزرگ' } },
        ])
      )
    );
    const [header, row] = csv.split("\r\n");

    expect(header).toContain("تأمین‌کننده");
    expect(row).toContain('"مبل ""لوکس"", بزرگ"');
    expect(row).toContain("10000000");
  });
});
