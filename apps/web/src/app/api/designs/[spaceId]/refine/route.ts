import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { applyInstruction } from "@/lib/refinement";
import { createScenarioVersion } from "@/lib/scenario-versions";
import { buildPlanDrawing, planDrawingToSvg } from "@/lib/plan-render";
import { saveRender } from "@/lib/design-view";
import { goodsTotalToman } from "@/lib/pricing";
import { toCatalogProduct } from "@/lib/catalog/map";
import type { ScenarioItem } from "@/lib/types";

const schema = z.object({
  scenarioId: z.string().min(1),
  instruction: z.string().trim().min(1).max(500),
});

// POST /api/designs/[spaceId]/refine — تغییر یک سناریو با دستور فارسی و ثبت نسخه
export async function POST(req: NextRequest, { params }: { params: { spaceId: string } }) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });

  const scenario = await db.scenario.findFirst({
    where: { id: parsed.data.scenarioId, spaceId: params.spaceId },
    include: { items: { include: { product: true } } },
  });
  if (!scenario) return NextResponse.json({ error: "سناریو یافت نشد" }, { status: 404 });

  const current: ScenarioItem[] = scenario.items.map((item) => ({
    category: item.category,
    label: item.label,
    quantity: item.quantity,
    preserved: item.preserved,
    notes: item.notes ?? undefined,
    product: item.product ? toCatalogProduct(item.product) : undefined,
  }));

  const result = applyInstruction(current, parsed.data.instruction);
  if (result.changes.length === 0) {
    return NextResponse.json({ changes: [], unhandled: result.unhandled, updated: false });
  }

  await createScenarioVersion(scenario.id);
  await db.$transaction([
    db.scenarioItem.deleteMany({ where: { scenarioId: scenario.id } }),
    db.scenarioItem.createMany({
      data: result.items.map((item) => ({
        scenarioId: scenario.id,
        category: item.category,
        label: item.label,
        quantity: item.quantity,
        productId: item.product?.id ?? null,
        preserved: Boolean(item.preserved),
        notes: item.notes,
      })),
    }),
    db.scenario.update({
      where: { id: scenario.id },
      data: { estimatedCost: goodsTotalToman(result.items) },
    }),
  ]);

  const space = await db.space.findUnique({
    where: { id: params.spaceId },
    select: { widthM: true, lengthM: true, areaSqm: true },
  });
  const widthM = space?.widthM ?? (space?.areaSqm ? Math.sqrt(space.areaSqm) : 4);
  const lengthM = space?.lengthM ?? (space?.areaSqm ? Math.sqrt(space.areaSqm) : 4);
  await saveRender(
    scenario.id,
    planDrawingToSvg(buildPlanDrawing(result.items, widthM, lengthM), scenario.title),
    "schematic-plan"
  );

  return NextResponse.json({ changes: result.changes, unhandled: result.unhandled, updated: true });
}
