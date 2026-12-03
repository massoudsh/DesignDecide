import { describe, expect, it } from "vitest";
import { buildPlanDrawing, planDrawingToSvg } from "./plan-render";
import type { ScenarioItem } from "./types";

const items: ScenarioItem[] = [
  { category: "مبلمان", label: "مبل", quantity: 1, product: { id: "s", name: "مبل", category: "مبلمان", tier: "STANDARD", priceToman: 1, widthCm: 200, depthCm: 90 } },
  { category: "فرش", label: "فرش", quantity: 1, product: { id: "r", name: "فرش", category: "فرش", tier: "STANDARD", priceToman: 1, widthCm: 200, depthCm: 300 } },
  { category: "نورپردازی", label: "چراغ", quantity: 1 },
];

describe("plan drawing", () => {
  it("scales the room and places every item", () => {
    const drawing = buildPlanDrawing(items, 4, 5);
    expect(drawing.roomWidth).toBe(160);
    expect(drawing.roomHeight).toBe(200);
    expect(drawing.blocks).toHaveLength(3);
    expect(drawing.overflow).toBe(false);
  });

  it("detects overflow when furniture exceeds the room", () => {
    const many = Array.from({ length: 6 }, (_, index) => ({ ...items[0], label: `مبل ${index}` }));
    expect(buildPlanDrawing(many, 2, 2).overflow).toBe(true);
  });

  it("renders valid SVG with escaped labels", () => {
    const svg = planDrawingToSvg(
      buildPlanDrawing(
        [{ ...items[0], product: { ...items[0].product!, name: 'مبل <لوکس> & "بزرگ"' } }],
        4,
        4
      ),
      "نقشه"
    );
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain("&lt;لوکس&gt;");
    expect(svg).toContain("&amp;");
  });
});
