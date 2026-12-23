import { generateScenario } from "@/lib/ai/scenario-generator";
import { findAlternatives } from "@/lib/catalog/alternatives";
import { seedCatalog } from "@/lib/catalog/seed-data";
import { evaluateLayoutFit } from "@/lib/layout";
import { buildPlanDrawing, planDrawingToSvg } from "@/lib/plan-render";
import {
  buildProcurementList,
  calculateCostBreakdown,
  compareScenarios,
  evaluateBudgetFit,
} from "@/lib/pricing";
import { applyInstruction } from "@/lib/refinement";
import type {
  BudgetFit,
  BudgetTier,
  CostBreakdown,
  DesignScenario,
  ProcurementGroup,
  ScenarioComparison,
  SpaceUsage,
} from "@/lib/types";
import {
  faNumber,
  faToman,
  faTomanWithUnit,
  toPersianDigits,
} from "@/lib/format";

export type SampleAudience = "architect" | "builder" | "consumer";

export const AUDIENCES: Record<
  SampleAudience,
  { label: string; short: string; blurb: string; href: string; icon: string }
> = {
  architect: {
    label: "معماران و طراحان",
    short: "معمار",
    blurb:
      "بریف قابل ارائه، نقشهٔ شماتیک تناسب‌سنجی‌شده و مقایسهٔ سه مسیر برای جلسه با کارفرما.",
    href: "/samples?audience=architect",
    icon: "◲",
  },
  builder: {
    label: "سازندگان و مجریان",
    short: "مجری",
    blurb:
      "فهرست خرید گروه‌بندی‌شده بر اساس تأمین‌کننده، زمان تحویل و برآورد حمل و نصب.",
    href: "/samples?audience=builder",
    icon: "▤",
  },
  consumer: {
    label: "خانواده‌ها و مصرف‌کنندگان",
    short: "خانواده",
    blurb:
      "سه مسیر با قیمت شفاف، بودجهٔ باقی‌مانده و امکان تغییر طرح با یک جملهٔ فارسی.",
    href: "/samples?audience=consumer",
    icon: "⌂",
  },
};

export const TIER_LABEL: Record<BudgetTier, string> = {
  ECONOMIC: "اقتصادی",
  STANDARD: "استاندارد",
  PREMIUM: "پریمیوم",
};

export const TIER_ORDER: BudgetTier[] = ["ECONOMIC", "STANDARD", "PREMIUM"];

export interface SampleSpec {
  slug: string;
  title: string;
  summary: string;
  city: string;
  roomType: string;
  usage: SpaceUsage;
  areaSqm: number;
  widthM: number;
  lengthM: number;
  style: string;
  budgetMaxToman?: number;
  mustKeep: string[];
  instruction: string;
  audience: SampleAudience[];
}

export const SAMPLE_SPECS: SampleSpec[] = [
  {
    slug: "living-room-tehran",
    title: "پذیرایی ۳۵ متری تهران",
    summary:
      "خانواده‌ای که میز تلویزیون فعلی را نگه می‌دارد و ترکیبی روشن و ساده می‌خواهد.",
    city: "تهران",
    roomType: "پذیرایی",
    usage: "FAMILY_HOME",
    areaSqm: 35,
    widthM: 5,
    lengthM: 6.5,
    style: "مینیمال",
    budgetMaxToman: 60_000_000,
    mustKeep: ["میز تلویزیون فعلی"],
    instruction: "مبل را ارزان‌تر کن",
    audience: ["architect", "consumer"],
  },
  {
    slug: "rental-unit-mashhad",
    title: "واحد اجاره‌ای ۲۴ متری مشهد",
    summary:
      "مالکی که برای اجارهٔ سریع، کالای بادوام و خوش‌قیمت با تحویل کوتاه می‌خواهد.",
    city: "مشهد",
    roomType: "نشیمن واحد اجاره‌ای",
    usage: "RENTAL_UNIT",
    areaSqm: 24,
    widthM: 4,
    lengthM: 6,
    style: "مدرن",
    budgetMaxToman: 25_000_000,
    mustKeep: [],
    instruction: "فرش را حذف کن",
    audience: ["builder", "consumer"],
  },
  {
    slug: "short-stay-kashan",
    title: "اقامتگاه کوتاه‌مدت ۴۵ متری کاشان",
    summary:
      "میزبان اقامتگاه که دنبال فضایی آمادهٔ عکاسی و پذیرای مهمان با بودجهٔ متوسط است.",
    city: "کاشان",
    roomType: "نشیمن اقامتگاه",
    usage: "SHORT_STAY",
    areaSqm: 45,
    widthM: 6,
    lengthM: 7.5,
    style: "اسکاندیناوی",
    budgetMaxToman: 75_000_000,
    mustKeep: ["تخت و کمد مهمان"],
    instruction: "نورپردازی را بهتر کن",
    audience: ["builder", "architect"],
  },
  {
    slug: "office-tehran",
    title: "دفتر کار ۳۰ متری تهران",
    summary:
      "استودیوی کوچک که گوشهٔ جلسهٔ حاضر و آماده برای مراجع می‌خواهد.",
    city: "تهران",
    roomType: "دفتر کار",
    usage: "OFFICE",
    areaSqm: 30,
    widthM: 5,
    lengthM: 5.5,
    style: "مدرن",
    budgetMaxToman: 55_000_000,
    mustKeep: ["میز کارکنان"],
    instruction: "دکور را حذف کن",
    audience: ["architect", "builder"],
  },
  {
    slug: "master-bedroom-isfahan",
    title: "اتاق خواب مستر ۲۰ متری اصفهان",
    summary:
      "زوج جوانی که با بودجهٔ محدود، حس آرام و کلاسیک با کمد دیواری موجود می‌خواهند.",
    city: "اصفهان",
    roomType: "اتاق خواب",
    usage: "FAMILY_HOME",
    areaSqm: 20,
    widthM: 4,
    lengthM: 4.5,
    style: "کلاسیک",
    budgetMaxToman: 45_000_000,
    mustKeep: ["کمد دیواری"],
    instruction: "پرده را ارزان‌تر کن",
    audience: ["consumer"],
  },
  {
    slug: "lobby-shiraz",
    title: "لابی ساختمان ۶۰ متری شیراز",
    summary:
      "سازنده‌ای که برای اولین برخورد با خریدار، لابی‌ای شیک ولی در سقف بودجه می‌خواهد.",
    city: "شیراز",
    roomType: "لابی ساختمان",
    usage: "OFFICE",
    areaSqm: 60,
    widthM: 7.5,
    lengthM: 8,
    style: "لوکس",
    budgetMaxToman: 200_000_000,
    mustKeep: ["کانتر پذیرش"],
    instruction: "مبل را لوکس‌تر کن",
    audience: ["architect", "builder"],
  },
  {
    slug: "cafe-tabriz",
    title: "کافهٔ کوچک ۵۰ متری تبریز",
    summary:
      "کافه‌داری که با بودجهٔ مشخص، ترکیبی مینیمال و بادوام با پیشخوان موجود می‌خواهد.",
    city: "تبریز",
    roomType: "کافه",
    usage: "OFFICE",
    areaSqm: 50,
    widthM: 6,
    lengthM: 7.5,
    style: "مینیمال",
    mustKeep: ["پیشخوان کافه"],
    instruction: "تعداد چراغ را ۳ کن",
    audience: ["architect", "builder"],
  },
  {
    slug: "kids-room-karaj",
    title: "اتاق کودک ۱۵ متری کرج",
    summary:
      "خانواده‌ای با بودجهٔ سخت‌گیرانه که می‌خواهد بداند طرح در این متراژ و بودجه جا می‌شود یا نه.",
    city: "کرج",
    roomType: "اتاق کودک",
    usage: "FAMILY_HOME",
    areaSqm: 15,
    widthM: 3.5,
    lengthM: 4,
    style: "مدرن",
    budgetMaxToman: 18_000_000,
    mustKeep: [],
    instruction: "فرش را حذف کن",
    audience: ["consumer"],
  },
  {
    slug: "old-house-yazd",
    title: "نشیمن خانهٔ قدیمی یزد",
    summary:
      "خانواده‌ای که مبل سه‌نفره و کتابخانهٔ دیواری را حفظ می‌کند و بقیۀ فضا را بازآرایی می‌کند.",
    city: "یزد",
    roomType: "نشیمن",
    usage: "FAMILY_HOME",
    areaSqm: 50,
    widthM: 6.5,
    lengthM: 7.7,
    style: "کلاسیک",
    budgetMaxToman: 65_000_000,
    mustKeep: ["مبل سه‌نفرهٔ قدیمی", "کتابخانهٔ دیواری"],
    instruction: "مبل را لوکس‌تر کن",
    audience: ["consumer", "architect"],
  },
  {
    slug: "kitchen-living-rasht",
    title: "نشیمن و آشپزخانهٔ ۴۰ متری رشت",
    summary:
      "مجری بازسازی که برای تحویل به کارفرما، نشیمنی گرم با سبک اسکاندیناوی می‌بندد.",
    city: "رشت",
    roomType: "نشیمن و آشپزخانه",
    usage: "FAMILY_HOME",
    areaSqm: 40,
    widthM: 5,
    lengthM: 8,
    style: "اسکاندیناوی",
    budgetMaxToman: 70_000_000,
    mustKeep: [],
    instruction: "دکور را حذف کن",
    audience: ["builder", "consumer"],
  },
];

const REASON_TEXT: Record<ScenarioComparison["recommendationReason"], string> = {
  within_budget: "پرشدیدترین مسیری که با سقف بودجه می‌خواند.",
  cheapest_over_budget:
    "همهٔ مسیرها از سقف بودجه بالاترند؛ کم‌هزینه‌ترین مسیر پیشنهاد شد.",
  balanced: "سقف بودجه‌ای تعیین نشده؛ مسیر متعادل پیشنهاد شد.",
};

export interface SampleDecision {
  title: string;
  detail: string;
  tone: "good" | "warn" | "neutral";
}

export interface SampleTierSummary {
  tier: BudgetTier;
  label: string;
  goodsToman: number;
  totalToman: number;
  withinBudget?: boolean;
}

export interface SampleOutput {
  spec: SampleSpec;
  audiences: SampleAudience[];
  tiers: SampleTierSummary[];
  comparison: ScenarioComparison;
  recommendedTier: BudgetTier;
  recommendationReason: ScenarioComparison["recommendationReason"];
  recommendationText: string;
  recommended: DesignScenario;
  planSvg: string;
  outline: string;
  breakdown: CostBreakdown;
  fit: BudgetFit;
  layoutStatus: "unknown" | "fits" | "tight" | "overflow";
  layoutMessage: string;
  items: Array<{
    category: string;
    name: string;
    priceToman: number;
    preserved: boolean;
    vendor?: string;
    leadTimeDays?: number;
  }>;
  alternatives: Array<{ from: string; to: string; deltaToman: number }>;
  refinement: { instruction: string; changes: string[]; unhandled: string[] };
  procurement: { vendorCount: number; maxLeadTimeDays?: number; lineCount: number };
  procurementGroups: ProcurementGroup[];
  decisions: SampleDecision[];
}

function budgetGapText(fit: BudgetFit): string {
  if (fit.status === "within") {
    return `${faTomanWithUnit(fit.remainingToman ?? 0)} از سقف بودجه باقی می‌ماند.`;
  }
  if (fit.status === "over") {
    return `${faTomanWithUnit(fit.overByToman ?? 0)} بیش از سقف بودجه است؛ جایگزین‌های ارزان‌تر را ببینید.`;
  }
  return "سقف بودجه‌ای تعیین نشده است.";
}

function signedDelta(delta: number): string {
  if (delta === 0) return "بدون تغییر قیمت";
  return delta > 0
    ? `${faToman(delta)} تومان گران‌تر`
    : `${faToman(Math.abs(delta))} تومان ارزان‌تر`;
}

/** ساخت خروجی تصمیم برای یک نمونه؛ همهٔ اعداد از موتور واقعی محاسبه می‌شوند. */
export async function buildSample(spec: SampleSpec): Promise<SampleOutput> {
  const scenarios = await Promise.all(
    TIER_ORDER.map((tier) =>
      generateScenario({
        roomType: spec.roomType,
        usage: spec.usage,
        areaSqm: spec.areaSqm,
        photoAnalyses: [],
        preference: {
          styleTags: [spec.style],
          budgetTier: tier,
          budgetMaxToman: spec.budgetMaxToman,
          mustKeep: spec.mustKeep,
          notes: spec.summary,
        },
      })
    )
  );

  const comparison = compareScenarios(scenarios, spec.budgetMaxToman);
  const recommended =
    scenarios.find((scenario) => scenario.tier === comparison.recommendedTier) ??
    scenarios[1];

  const tiers: SampleTierSummary[] = scenarios.map((scenario) => {
    const goodsToman = scenario.items.reduce(
      (sum, item) => sum + (item.product?.priceToman ?? 0) * item.quantity,
      0
    );
    const totalToman = calculateCostBreakdown(scenario.items).totalToman;
    return {
      tier: scenario.tier,
      label: TIER_LABEL[scenario.tier],
      goodsToman,
      totalToman,
      withinBudget: spec.budgetMaxToman
        ? totalToman <= spec.budgetMaxToman
        : undefined,
    };
  });

  const breakdown = calculateCostBreakdown(recommended.items);
  const fit = evaluateBudgetFit(breakdown.totalToman, spec.budgetMaxToman);
  const layout = evaluateLayoutFit(
    recommended.items,
    { widthM: spec.widthM, lengthM: spec.lengthM },
    spec.areaSqm
  );

  const drawing = buildPlanDrawing(recommended.items, spec.widthM, spec.lengthM);
  const planSvg = planDrawingToSvg(
    drawing,
    `${spec.roomType} · مسیر ${TIER_LABEL[recommended.tier]}`
  );

  const alternatives = recommended.items
    .filter((item) => !item.preserved && item.product)
    .flatMap((item) =>
      findAlternatives(item.product!, seedCatalog, 1).map((alternative) => ({
        from: item.label,
        to: alternative.product.name,
        deltaToman: alternative.priceDeltaToman,
      }))
    )
    .filter((alternative) => alternative.deltaToman < 0)
    .sort((a, b) => a.deltaToman - b.deltaToman)
    .slice(0, 2);

  const rawRefinement = applyInstruction(recommended.items, spec.instruction);
  const refinement = {
    instruction: spec.instruction,
    changes: rawRefinement.changes.map(toPersianDigits),
    unhandled: rawRefinement.unhandled.map(toPersianDigits),
  };
  // اقلام حفظ‌شده خریدنی نیستند؛ در فهرست تأمین هم نمی‌آیند.
  const procurementGroups = buildProcurementList(recommended)
    .map((group) => ({
      ...group,
      lines: group.lines.filter((line) => line.lineTotalToman > 0),
    }))
    .filter((group) => group.lines.length > 0);
  const leadTimes = procurementGroups
    .flatMap((group) => group.lines)
    .map((line) => line.leadTimeDays)
    .filter((days): days is number => typeof days === "number");
  const procurement = {
    vendorCount: procurementGroups.length,
    maxLeadTimeDays: leadTimes.length ? Math.max(...leadTimes) : undefined,
    lineCount: procurementGroups.reduce(
      (sum, group) => sum + group.lines.length,
      0
    ),
  };

  const items = recommended.items.map((item) => ({
    category: item.category,
    name: item.label,
    priceToman: (item.product?.priceToman ?? 0) * item.quantity,
    preserved: Boolean(item.preserved),
    vendor: item.product?.vendor,
    leadTimeDays: item.product?.leadTimeDays,
  }));

  const recommendationText = REASON_TEXT[comparison.recommendationReason];
  const layoutTone: SampleDecision["tone"] =
    layout.status === "fits"
      ? "good"
      : layout.status === "unknown"
        ? "neutral"
        : "warn";

  const decisions: SampleDecision[] = [
    {
      title: "تیر پیشنهادی",
      detail: `${TIER_LABEL[recommended.tier]} — ${recommendationText}`,
      tone:
        comparison.recommendationReason === "cheapest_over_budget"
          ? "warn"
          : "good",
    },
    {
      title: "تناسب چیدمان",
      detail: layout.message,
      tone: layoutTone,
    },
    {
      title: "سقف بودجه",
      detail: budgetGapText(fit),
      tone: fit.status === "over" ? "warn" : fit.status === "within" ? "good" : "neutral",
    },
    {
      title: "کاهش هزینه بدون تغییر سبک",
      detail:
        alternatives.length > 0
          ? alternatives
              .map(
                (alternative) =>
                  `«${alternative.from}» را با «${alternative.to}» عوض کنید (${signedDelta(alternative.deltaToman)}).`
              )
              .join(" ")
          : "برای اقلام این مسیر جایگزین ارزان‌تری در کاتالوگ نمونه ثبت نشده است.",
      tone: alternatives.length > 0 ? "good" : "neutral",
    },
    {
      title: "تأمین و زمان تحویل",
      detail: `${faNumber(procurement.vendorCount)} گروه تأمین‌کننده برای ${faNumber(procurement.lineCount)} قلم کالا${
        procurement.maxLeadTimeDays
          ? ` · حداکثر ${faNumber(procurement.maxLeadTimeDays)} روز تا تحویل`
          : ""
      }.`,
      tone: "neutral",
    },
    {
      title: "تغییر با یک جمله",
      detail: `«${spec.instruction}» → ${
        refinement.changes.join(" ") ||
        refinement.unhandled.join(" ") ||
        "تغییری لازم نبود."
      }`,
      tone: refinement.changes.length > 0 ? "good" : "neutral",
    },
  ];

  return {
    spec,
    audiences: spec.audience,
    tiers,
    comparison,
    recommendedTier: recommended.tier,
    recommendationReason: comparison.recommendationReason,
    recommendationText,
    recommended,
    planSvg,
    outline: `${spec.widthM} × ${spec.lengthM} متر`,
    breakdown,
    fit,
    layoutStatus: layout.status,
    layoutMessage: layout.message,
    items,
    alternatives,
    refinement,
    procurement,
    procurementGroups,
    decisions,
  };
}

export function getSampleSpec(slug: string): SampleSpec | undefined {
  return SAMPLE_SPECS.find((spec) => spec.slug === slug);
}

export function samplesForAudience(audience: SampleAudience): SampleSpec[] {
  return SAMPLE_SPECS.filter((spec) => spec.audience.includes(audience));
}

export function isSampleAudience(value: string | undefined): value is SampleAudience {
  return value === "architect" || value === "builder" || value === "consumer";
}

/** خلاصهٔ کوتاه یک نمونه برای کارت‌های فهرست؛ بدون ساخت کل خروجی سنگین. */
export async function buildSampleSummaries() {
  return Promise.all(
    SAMPLE_SPECS.map(async (spec) => {
      const sample = await buildSample(spec);
      return {
        spec,
        sample,
      };
    })
  );
}

/** لینک ساخت طراحی مشابه یک نمونه؛ فرم صفحهٔ اصلی را پیش‌پر می‌کند. */
export function sampleFormHref(spec: SampleSpec): string {
  const params = new URLSearchParams();
  params.set("title", `طراحی مشابه: ${spec.title}`);
  params.set("room", spec.roomType);
  params.set("area", String(spec.areaSqm));
  params.set("width", String(spec.widthM));
  params.set("length", String(spec.lengthM));
  params.set("style", spec.style);
  if (spec.budgetMaxToman) params.set("budget", String(spec.budgetMaxToman));
  if (spec.mustKeep.length > 0) params.set("keep", spec.mustKeep.join("، "));
  return `/?${params.toString()}#new`;
}
