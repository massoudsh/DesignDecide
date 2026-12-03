import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { buildPlanDrawing, planDrawingToSvg } from "@/lib/plan-render";
import { saveRender } from "@/lib/design-view";
import { toCatalogProduct } from "@/lib/catalog/map";
import type { ScenarioItem } from "@/lib/types";

const schema = z.object({ scenarioId: z.string().min(1) });

// POST — بازتولید نقشهٔ شماتیک برای سناریوی انتخاب‌شده
export async function POST(req: NextRequest, { params }: { params: { spaceId: string } }) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });

  const scenario = await db.scenario.findFirst({
    where: { id: parsed.data.scenarioId, spaceId: params.spaceId },
    include: { items: { include: { product: true } }, space: true },
  });
  if (!scenario) return NextResponse.json({ error: "سناریو یافت نشد" }, { status: 404 });

  const items: ScenarioItem[] = scenario.items.map((item) => ({
    category: item.category,
    label: item.label,
    quantity: item.quantity,
    preserved: item.preserved,
    product: item.product ? toCatalogProduct(item.product) : undefined,
  }));
  const widthM = scenario.space.widthM ?? (scenario.space.areaSqm ? Math.sqrt(scenario.space.areaSqm) : 4);
  const lengthM = scenario.space.lengthM ?? (scenario.space.areaSqm ? Math.sqrt(scenario.space.areaSqm) : 4);

  const render = await saveRender(
    scenario.id,
    planDrawingToSvg(buildPlanDrawing(items, widthM, lengthM), scenario.title),
    "schematic-plan"
  );
  return NextResponse.json({ render: { url: render.url, provider: render.provider, createdAt: render.createdAt } }, { status: 201 });
}
