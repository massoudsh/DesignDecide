import type {
  BudgetTier,
  CatalogProduct,
  DesignScenario,
  ScenarioGenerationInput,
  ScenarioItem,
} from "@/lib/types";
import { seedCatalog } from "@/lib/catalog/seed-data";
import { goodsTotalToman } from "@/lib/pricing";

const CATEGORIES = ["مبلمان", "فرش", "نورپردازی", "پرده", "دکور"] as const;

const tierLabel: Record<BudgetTier, string> = {
  ECONOMIC: "اقتصادی",
  STANDARD: "استاندارد",
  PREMIUM: "پریمیوم",
};

/** امتیاز سبک: کالاهایی که سبک کاربر را پوشش می‌دهند مقدم‌اند. */
function styleScore(product: CatalogProduct, styleTags: string[]): number {
  if (styleTags.length === 0 || !product.styles) return 0;
  return styleTags.some((tag) =>
    product.styles?.some((style) => style.includes(tag) || tag.includes(style))
  )
    ? 1
    : 0;
}

function pickProduct(
  category: string,
  tier: BudgetTier,
  styleTags: string[]
): CatalogProduct | undefined {
  const candidates = seedCatalog.filter(
    (product) => product.category === category && product.tier === tier
  );
  return [...candidates].sort(
    (a, b) =>
      styleScore(b, styleTags) - styleScore(a, styleTags) || a.priceToman - b.priceToman
  )[0];
}

/**
 * موتور تولید سناریوی طراحی برای یک تیر بودجه.
 * انتخاب کالا بر اساس تیر و سبک انجام می‌شود، وسایل «حفظ‌شدنی» بدون قیمت
 * در سناریو می‌مانند، و عبور از سقف بودجه در توصیف گزارش می‌شود.
 *
 * TODO(phase-2): جایگزینی انتخاب با LLM برای ترکیب‌بندی خلاقانه و چیدمان.
 */
export async function generateScenario(
  input: ScenarioGenerationInput
): Promise<DesignScenario> {
  const { preference } = input;
  const tier = preference.budgetTier;

  const items = CATEGORIES.map((category): ScenarioItem | null => {
    const product = pickProduct(category, tier, preference.styleTags);
    if (!product) return null;
    return { category, label: product.name, quantity: 1, product };
  }).filter((item): item is ScenarioItem => item !== null);

  for (const kept of preference.mustKeep) {
    items.push({
      category: "حفظ‌شده",
      label: kept,
      quantity: 1,
      preserved: true,
      notes: "این وسیله حفظ می‌شود و در برآورد هزینه خرید لحاظ نشده است.",
    });
  }

  const estimatedCostToman = goodsTotalToman(items);
  const photoHint = input.photoAnalyses[0];

  const description = [
    `ترکیب ${tierLabel[tier]} با تمرکز بر ${preference.styleTags.join("، ") || "سبک انتخابی"}.`,
    input.areaSqm ? `برای حدود ${Math.round(input.areaSqm)} متر مربع.` : "",
    photoHint?.issues.length ? `نکتهٔ تحلیل عکس: ${photoHint.issues[0]}` : "",
    preference.budgetMaxToman && estimatedCostToman > preference.budgetMaxToman
      ? "این مسیر از سقف بودجه عبور می‌کند؛ جایگزین‌های ارزان‌تر را ببینید."
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    tier,
    title: `سناریوی ${tierLabel[tier]} برای ${input.roomType}`,
    description,
    items,
    estimatedCostToman,
  };
}
