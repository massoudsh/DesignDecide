import { describe, expect, it } from "vitest";
import { applyInstruction } from "./refinement";
import type { ScenarioItem } from "./types";

const items: ScenarioItem[] = [
  { category: "مبلمان", label: "مبل ال شکل استاندارد", quantity: 1, product: { id: "sofa-std-1", name: "مبل ال شکل استاندارد", category: "مبلمان", tier: "STANDARD", priceToman: 22_000_000 } },
  { category: "فرش", label: "فرش ماشینی طرح مدرن ۹ متری", quantity: 1, product: { id: "rug-std-1", name: "فرش ماشینی طرح مدرن ۹ متری", category: "فرش", tier: "STANDARD", priceToman: 9_800_000 } },
];

describe("conversational refinement", () => {
  it("removes a category", () => {
    const result = applyInstruction(items, "فرش را حذف کن");
    expect(result.items.map((item) => item.category)).toEqual(["مبلمان"]);
    expect(result.changes[0]).toContain("حذف");
  });

  it("changes quantity", () => {
    const result = applyInstruction(items, "تعداد چراغ را ۲ کن");
    expect(result.changes).toEqual([]);
    expect(result.unhandled[0]).toContain("وجود ندارد");

    const withLight: ScenarioItem[] = [...items, { category: "نورپردازی", label: "چراغ", quantity: 1, product: { id: "light-std-1", name: "چراغ", category: "نورپردازی", tier: "STANDARD", priceToman: 3_500_000 } }];
    const updated = applyInstruction(withLight, "تعداد چراغ را ۲ کن");
    expect(updated.items.find((item) => item.category === "نورپردازی")?.quantity).toBe(2);
  });

  it("downgrades to a cheaper product in the same category", () => {
    const result = applyInstruction(items, "مبل را ارزان‌تر کن");
    const sofa = result.items.find((item) => item.category === "مبلمان");
    expect(sofa?.product?.priceToman).toBeLessThan(22_000_000);
    expect(sofa?.category).toBe("مبلمان");
  });

  it("upgrades to a pricier product", () => {
    const result = applyInstruction(items, "مبل را لوکس‌تر کن");
    const sofa = result.items.find((item) => item.category === "مبلمان");
    expect(sofa?.product?.priceToman).toBeGreaterThan(22_000_000);
  });

  it("keeps preserved items untouched", () => {
    const withPreserved: ScenarioItem[] = [...items, { category: "حفظ‌شده", label: "مبل قدیمی", quantity: 1, preserved: true }];
    const result = applyInstruction(withPreserved, "مبل را حذف کن");
    expect(result.items.some((item) => item.preserved)).toBe(true);
  });

  it("explains unhandled instructions instead of failing silently", () => {
    expect(applyInstruction(items, "").unhandled).toHaveLength(1);
    expect(applyInstruction(items, "سقف را بلندتر کن").unhandled[0]).toContain("دستهٔ کالا");
  });
});
