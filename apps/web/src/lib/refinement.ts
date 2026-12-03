import type { CatalogProduct, ScenarioItem } from "@/lib/types";
import { seedCatalog } from "@/lib/catalog/seed-data";

export interface RefinementResult {
  items: ScenarioItem[];
  changes: string[];
  unhandled: string[];
}

const CATEGORY_WORDS: Array<{ category: string; words: string[] }> = [
  { category: "مبلمان", words: ["مبل", "کاناپه", "نشیمن"] },
  { category: "فرش", words: ["فرش", "قالی", "گلیم"] },
  { category: "نورپردازی", words: ["چراغ", "لوستر", "نور", "آباژور"] },
  { category: "پرده", words: ["پرده"] },
  { category: "دکور", words: ["دکور", "تابلو", "گیاه", "اکسسوری"] },
];

const REMOVE_WORDS = ["حذف", "بردار", "نمی‌خوام", "نمیخوام", "بدون"];
const CHEAPER_WORDS = ["ارزان", "اقتصادی", "کم‌هزینه", "کمهزینه", "کمتر"];
const PREMIUM_WORDS = ["لوکس", "گران", "پریمیوم", "بهتر", "باکیفیت"];
const REPLACE_WORDS = ["عوض", "تغییر", "جایگزین", "به‌جای", "بجای"];

function detectCategory(text: string): string | undefined {
  return CATEGORY_WORDS.find((entry) =>
    entry.words.some((word) => text.includes(word))
  )?.category;
}

function detectDirection(text: string): "cheaper" | "premium" | undefined {
  if (CHEAPER_WORDS.some((word) => text.includes(word))) return "cheaper";
  if (PREMIUM_WORDS.some((word) => text.includes(word))) return "premium";
  return undefined;
}

function parseQuantity(text: string): number | undefined {
  const digits = text.match(/[0-9۰-۹]+/)?.[0];
  if (!digits) return undefined;
  const normalized = digits.replace(/[۰-۹]/g, (digit) =>
    String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
  );
  const value = Number(normalized);
  return Number.isFinite(value) && value > 0 && value <= 20 ? value : undefined;
}

function candidates(category: string, current?: CatalogProduct): CatalogProduct[] {
  return seedCatalog.filter(
    (product) => product.category === category && product.id !== current?.id
  );
}

/**
 * تفسیر دستور فارسی کاربر به تغییرات مشخص روی اقلام سناریو.
 * عمداً قاعده‌محور است: بدون LLM هم قابل تست و قابل پیش‌بینی می‌ماند.
 */
export function applyInstruction(
  items: ScenarioItem[],
  instruction: string
): RefinementResult {
  const text = instruction.trim();
  const category = detectCategory(text);
  const direction = detectDirection(text);
  const quantity = parseQuantity(text);
  const wantsRemoval = REMOVE_WORDS.some((word) => text.includes(word));
  const wantsReplace = REPLACE_WORDS.some((word) => text.includes(word));

  if (!text) {
    return { items, changes: [], unhandled: ["دستور خالی است."] };
  }

  if (!category) {
    return {
      items,
      changes: [],
      unhandled: [
        "دستهٔ کالا تشخیص داده نشد. مثلاً بنویسید «مبل را ارزان‌تر کن» یا «فرش را حذف کن».",
      ],
    };
  }

  const index = items.findIndex(
    (item) => item.category === category && !item.preserved
  );
  if (index === -1) {
    return {
      items,
      changes: [],
      unhandled: [`در این سناریو آیتمی از دستهٔ «${category}» وجود ندارد.`],
    };
  }

  const current = items[index];
  const changes: string[] = [];
  const next = [...items];

  if (wantsRemoval) {
    next.splice(index, 1);
    changes.push(`${category} حذف شد.`);
    return { items: next, changes, unhandled: [] };
  }

  if (quantity) {
    next[index] = { ...current, quantity };
    changes.push(`تعداد ${category} به ${quantity} تغییر کرد.`);
    return { items: next, changes, unhandled: [] };
  }

  if (direction || wantsReplace) {
    const pool = candidates(category, current.product);
    const sorted = [...pool].sort((a, b) => a.priceToman - b.priceToman);
    const replacement =
      direction === "cheaper"
        ? sorted.find((product) => product.priceToman < (current.product?.priceToman ?? 0))
        : direction === "premium"
          ? [...sorted].reverse().find((product) => product.priceToman > (current.product?.priceToman ?? 0))
          : sorted[0];

    if (!replacement) {
      return {
        items,
        changes: [],
        unhandled: [
          direction === "cheaper"
            ? `${category} ارزان‌تری در کاتالوگ نیست.`
            : `${category} گران‌تر یا جایگزینی در کاتالوگ نیست.`,
        ],
      };
    }

    next[index] = {
      ...current,
      label: replacement.name,
      product: replacement,
    };
    changes.push(
      `${category} به «${replacement.name}» تغییر کرد (${replacement.tier === "PREMIUM" ? "پریمیوم" : replacement.tier === "STANDARD" ? "استاندارد" : "اقتصادی"}).`
    );
    return { items: next, changes, unhandled: [] };
  }

  return {
    items,
    changes: [],
    unhandled: [
      "دستور را نفهمیدم. می‌توانید حذف، تغییر تعداد، یا ارزان‌تر/گران‌تر کردن یک دسته را بخواهید.",
    ],
  };
}
