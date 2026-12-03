import type {
  BudgetFit,
  BudgetTier,
  CostBreakdown,
  DesignScenario,
  ProcurementGroup,
  ProcurementLine,
  ScenarioComparison,
  ScenarioComparisonRow,
  ScenarioItem,
} from "@/lib/types";

/**
 * نرخ‌های ثابت هزینه‌های اجرایی روی جمع کالا.
 * این نرخ‌ها تخمینی و قابل‌تنظیم‌اند؛ در فاز ۲ باید از دادهٔ واقعی مجری/تأمین‌کننده بیایند.
 */
export const COST_RATES = {
  delivery: 0.04,
  installation: 0.08,
  contingency: 0.05,
} as const;

const ROUND_TO_TOMAN = 1_000;
const UNKNOWN_VENDOR = "بدون تأمین‌کنندهٔ ثبت‌شده";

function roundToman(value: number): number {
  return Math.round(value / ROUND_TO_TOMAN) * ROUND_TO_TOMAN;
}

export function goodsTotalToman(items: ScenarioItem[]): number {
  return items.reduce(
    (sum, item) => sum + (item.product?.priceToman ?? 0) * item.quantity,
    0
  );
}

/** تفکیک شفاف هزینه: کالا، حمل، نصب و ذخیرهٔ احتیاطی. */
export function calculateCostBreakdown(items: ScenarioItem[]): CostBreakdown {
  const goodsToman = goodsTotalToman(items);
  const deliveryToman = roundToman(goodsToman * COST_RATES.delivery);
  const installationToman = roundToman(goodsToman * COST_RATES.installation);
  const contingencyToman = roundToman(goodsToman * COST_RATES.contingency);

  return {
    goodsToman,
    deliveryToman,
    installationToman,
    contingencyToman,
    totalToman:
      goodsToman + deliveryToman + installationToman + contingencyToman,
  };
}

/** مقایسهٔ جمع کل (شامل خدمات) با سقف بودجهٔ کاربر. */
export function evaluateBudgetFit(
  totalToman: number,
  budgetMaxToman?: number
): BudgetFit {
  if (!budgetMaxToman || budgetMaxToman <= 0) {
    return { status: "unknown" };
  }
  if (totalToman <= budgetMaxToman) {
    return {
      status: "within",
      budgetMaxToman,
      remainingToman: budgetMaxToman - totalToman,
    };
  }
  return {
    status: "over",
    budgetMaxToman,
    overByToman: totalToman - budgetMaxToman,
  };
}

/**
 * جدول مقایسهٔ سه تیر: قیمت کالای هر دسته در هر تیر + پیشنهاد تیر مناسب.
 * جمع ردیف‌ها «کالا» است؛ `totalsToman` شامل هزینه‌های اجرایی است.
 */
export function compareScenarios(
  scenarios: DesignScenario[],
  budgetMaxToman?: number
): ScenarioComparison {
  const categories: string[] = [];
  for (const scenario of scenarios) {
    for (const item of scenario.items) {
      if (!categories.includes(item.category)) categories.push(item.category);
    }
  }

  const rows: ScenarioComparisonRow[] = categories.map((category) => {
    const pricesToman: Partial<Record<BudgetTier, number>> = {};
    for (const scenario of scenarios) {
      const categoryTotal = scenario.items
        .filter((item) => item.category === category)
        .reduce(
          (sum, item) => sum + (item.product?.priceToman ?? 0) * item.quantity,
          0
        );
      if (categoryTotal > 0) pricesToman[scenario.tier] = categoryTotal;
    }
    return { category, pricesToman };
  });

  const totalsToman: Partial<Record<BudgetTier, number>> = {};
  for (const scenario of scenarios) {
    totalsToman[scenario.tier] = calculateCostBreakdown(
      scenario.items
    ).totalToman;
  }

  return {
    rows,
    totalsToman,
    ...pickRecommendation(scenarios, totalsToman, budgetMaxToman),
  };
}

function pickRecommendation(
  scenarios: DesignScenario[],
  totalsToman: Partial<Record<BudgetTier, number>>,
  budgetMaxToman?: number
): Pick<ScenarioComparison, "recommendedTier" | "recommendationReason"> {
  const ranked = scenarios
    .map((scenario) => ({
      tier: scenario.tier,
      total: totalsToman[scenario.tier] ?? 0,
    }))
    .sort((a, b) => a.total - b.total);

  if (budgetMaxToman && budgetMaxToman > 0) {
    const affordable = ranked.filter((entry) => entry.total <= budgetMaxToman);
    if (affordable.length > 0) {
      return {
        recommendedTier: affordable[affordable.length - 1].tier,
        recommendationReason: "within_budget",
      };
    }
    return {
      recommendedTier: ranked[0].tier,
      recommendationReason: "cheapest_over_budget",
    };
  }

  const balanced =
    ranked.find((entry) => entry.tier === "STANDARD") ??
    ranked[Math.floor((ranked.length - 1) / 2)];
  return {
    recommendedTier: balanced.tier,
    recommendationReason: "balanced",
  };
}

/** فهرست خرید قابل‌تأمین، گروه‌بندی‌شده بر اساس تأمین‌کننده. */
export function buildProcurementList(
  scenario: DesignScenario
): ProcurementGroup[] {
  const groups = new Map<string, ProcurementLine[]>();

  for (const item of scenario.items) {
    const vendor = item.product?.vendor ?? UNKNOWN_VENDOR;
    const unitPriceToman = item.product?.priceToman ?? 0;
    const line: ProcurementLine = {
      vendor,
      category: item.category,
      productName: item.product?.name ?? item.label,
      quantity: item.quantity,
      unitPriceToman,
      lineTotalToman: unitPriceToman * item.quantity,
      leadTimeDays: item.product?.leadTimeDays,
      availability: item.product?.availability,
      stockCity: item.product?.stockCity,
      priceUpdatedAt: item.product?.priceUpdatedAt,
    };
    groups.set(vendor, [...(groups.get(vendor) ?? []), line]);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "fa"))
    .map(([vendor, lines]) => ({
      vendor,
      lines: [...lines].sort((a, b) => a.category.localeCompare(b.category, "fa")),
      subtotalToman: lines.reduce((sum, line) => sum + line.lineTotalToman, 0),
    }));
}

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV فهرست خرید برای اکسل؛ BOM را هنگام دانلود اضافه کنید. */
export function buildProcurementCsv(groups: ProcurementGroup[]): string {
  const header = [
    "تأمین‌کننده",
    "دسته",
    "کالا",
    "تعداد",
    "قیمت واحد (تومان)",
    "جمع ردیف (تومان)",
    "زمان تأمین (روز)",
  ];
  const rows: Array<Array<string | number>> = [header];

  for (const group of groups) {
    for (const line of group.lines) {
      rows.push([
        line.vendor,
        line.category,
        line.productName,
        line.quantity,
        line.unitPriceToman,
        line.lineTotalToman,
        line.leadTimeDays ?? "",
      ]);
    }
  }

  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}
