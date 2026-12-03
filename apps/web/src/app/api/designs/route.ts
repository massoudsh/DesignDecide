import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { generateScenario } from "@/lib/ai/scenario-generator";
import { analyzeSpacePhoto } from "@/lib/ai/vision";
import { buildPlanDrawing, planDrawingToSvg } from "@/lib/plan-render";
import { loadDesign, saveRender } from "@/lib/design-view";
import { goodsTotalToman } from "@/lib/pricing";
import type { BudgetTier } from "@/lib/types";

const bodySchema = z.object({
  email: z.string().email().max(320),
  title: z.string().trim().min(1).max(200),
  roomType: z.string().trim().min(1).max(100),
  usage: z.enum(["FAMILY_HOME", "RENTAL_UNIT", "SHORT_STAY", "SMALL_SPACE", "OFFICE"]),
  areaSqm: z.number().positive().max(10_000).optional(),
  widthM: z.number().positive().max(100).optional(),
  lengthM: z.number().positive().max(100).optional(),
  styleTags: z.array(z.string().trim().min(1).max(40)).max(8),
  budgetMaxToman: z.number().int().positive().max(1_000_000_000_000).optional(),
  mustKeep: z.array(z.string().trim().min(1).max(80)).max(20),
  notes: z.string().max(2_000).optional(),
  photoUrls: z.array(z.string().max(2_000)).max(5).optional(),
});

const TIERS: BudgetTier[] = ["ECONOMIC", "STANDARD", "PREMIUM"];

// POST /api/designs — ساخت طراحی پایدار با سه سناریو، رندر شماتیک و لینک اشتراک
export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ورودی نامعتبر", issues: parsed.error.issues }, { status: 400 });
  }
  const input = parsed.data;

  const email = input.email.toLowerCase();
  const user = await db.user.upsert({ where: { email }, create: { email }, update: {} });

  const photoUrls = input.photoUrls ?? [];
  const analyses = await Promise.all(
    photoUrls.map((url) => analyzeSpacePhoto(url, input.roomType, input.areaSqm))
  );

  const space = await db.space.create({
    data: {
      userId: user.id,
      title: input.title,
      roomType: input.roomType,
      usage: input.usage,
      areaSqm: input.areaSqm,
      widthM: input.widthM,
      lengthM: input.lengthM,
      preference: {
        create: {
          styleTags: input.styleTags,
          budgetTier: "STANDARD",
          budgetMax: input.budgetMaxToman,
          mustKeep: input.mustKeep,
          notes: input.notes,
        },
      },
    },
  });

  for (const [index, analysis] of analyses.entries()) {
    await db.photo.create({
      data: { spaceId: space.id, url: photoUrls[index], analysis: analysis as never },
    });
  }

  for (const tier of TIERS) {
    const scenario = await generateScenario({
      roomType: input.roomType,
      usage: input.usage,
      areaSqm: input.areaSqm,
      photoAnalyses: analyses,
      preference: {
        styleTags: input.styleTags,
        budgetTier: tier,
        budgetMaxToman: input.budgetMaxToman,
        mustKeep: input.mustKeep,
        notes: input.notes,
      },
    });

    const saved = await db.scenario.create({
      data: {
        spaceId: space.id,
        tier,
        title: scenario.title,
        description: scenario.description,
        estimatedCost: goodsTotalToman(scenario.items),
        items: {
          create: scenario.items.map((item) => ({
            category: item.category,
            label: item.label,
            quantity: item.quantity,
            productId: item.product?.id ?? null,
            preserved: Boolean(item.preserved),
            notes: item.notes,
          })),
        },
      },
    });

    const widthM = input.widthM ?? (input.areaSqm ? Math.sqrt(input.areaSqm) : 4);
    const lengthM = input.lengthM ?? (input.areaSqm ? Math.sqrt(input.areaSqm) : 4);
    const drawing = buildPlanDrawing(scenario.items, widthM, lengthM);
    await saveRender(saved.id, planDrawingToSvg(drawing, scenario.title), "schematic-plan");
  }

  const design = await loadDesign({ id: space.id });
  return NextResponse.json({ design }, { status: 201 });
}
