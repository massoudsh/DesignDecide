import { db } from "@/lib/db";
import type { DesignView, ScenarioView } from "@/lib/types";

/** خواندن طراحی کامل برای workspace و صفحهٔ اشتراک، بدون افشای ایمیل کاربر. */
export async function loadDesign(where: { id: string } | { shareToken: string }): Promise<DesignView | null> {
  const space = await db.space.findUnique({
    where: where as never,
    include: {
      preference: true,
      photos: { select: { id: true } },
      scenarios: {
        orderBy: { tier: "asc" },
        include: {
          items: { include: { product: true } },
          renders: { orderBy: { createdAt: "desc" }, take: 3 },
          versions: { select: { version: true } },
        },
      },
      quotes: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!space) return null;

  const scenarios: ScenarioView[] = space.scenarios.map((scenario) => ({
    id: scenario.id,
    tier: scenario.tier,
    title: scenario.title,
    description: scenario.description,
    estimatedCostToman: scenario.estimatedCost ?? 0,
    items: scenario.items.map((item) => ({
      id: item.id,
      category: item.category,
      label: item.label,
      quantity: item.quantity,
      unitPriceToman: item.product?.priceToman ?? 0,
      approved: item.approved,
      preserved: item.preserved,
      widthCm: item.product?.widthCm ?? null,
      depthCm: item.product?.depthCm ?? null,
      notes: item.notes,
      productId: item.productId,
    })),
    renders: scenario.renders.map((render) => ({
      url: render.url,
      provider: render.provider,
      createdAt: render.createdAt.toISOString(),
    })),
    versionCount: scenario.versions.length,
  }));

  const warnings: string[] = [];
  if (space.photos.length === 0) warnings.push("هنوز عکسی برای این فضا ثبت نشده است.");
  if (!space.widthM || !space.lengthM) warnings.push("برای بررسی تناسب چیدمان، ابعاد اتاق را کامل کنید.");

  return {
    spaceId: space.id,
    shareToken: space.shareToken,
    title: space.title,
    roomType: space.roomType,
    usage: space.usage,
    areaSqm: space.areaSqm,
    widthM: space.widthM,
    lengthM: space.lengthM,
    styleTags: space.preference?.styleTags ?? [],
    budgetMaxToman: space.preference?.budgetMax ?? null,
    mustKeep: space.preference?.mustKeep ?? [],
    notes: space.preference?.notes ?? null,
    scenarios,
    quotes: space.quotes.map((quote) => ({
      id: quote.id,
      vendor: quote.vendor,
      contact: quote.contact,
      note: quote.note,
      status: quote.status,
      createdAt: quote.createdAt.toISOString(),
    })),
    photoCount: space.photos.length,
    warnings,
  };
}

/** ذخیرهٔ یک تصویر شماتیک و ثبت آن به‌عنوان render سناریو. */
export async function saveRender(scenarioId: string, svg: string, provider: string) {
  const url = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  return db.scenarioRender.create({ data: { scenarioId, url, provider } });
}
