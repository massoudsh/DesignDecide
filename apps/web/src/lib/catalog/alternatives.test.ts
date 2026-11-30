import { describe, expect, it } from "vitest";
import { findAlternatives } from "./alternatives";
import type { CatalogProduct } from "../types";

function product(
  id: string,
  category: string,
  priceToman: number
): CatalogProduct {
  return { id, name: id, category, tier: "STANDARD", priceToman };
}

const catalog = [
  product("sofa-std", "مبلمان", 20_000_000),
  product("sofa-cheap", "مبلمان", 12_000_000),
  product("sofa-close", "مبلمان", 19_000_000),
  product("sofa-lux", "مبلمان", 40_000_000),
  product("rug", "فرش", 20_000_000),
];

describe("product alternatives", () => {
  it("keeps the category and excludes the current product", () => {
    const alternatives = findAlternatives(catalog[0], catalog);

    expect(alternatives.every((entry) => entry.product.category === "مبلمان")).toBe(true);
    expect(alternatives.some((entry) => entry.product.id === "sofa-std")).toBe(false);
  });

  it("orders by the smallest absolute price difference", () => {
    const alternatives = findAlternatives(catalog[0], catalog);

    expect(alternatives.map((entry) => entry.product.id)).toEqual([
      "sofa-close",
      "sofa-cheap",
    ]);
    expect(alternatives[0].priceDeltaToman).toBe(-1_000_000);
  });

  it("respects the limit and returns nothing for a unique category", () => {
    expect(findAlternatives(catalog[0], catalog, 1)).toHaveLength(1);
    expect(findAlternatives(catalog[4], catalog)).toEqual([]);
  });
});
