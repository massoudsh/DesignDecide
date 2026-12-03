import type { ScenarioItem } from "@/lib/types";

/** حاشیهٔ گردش دور مبلمان در هر ضلع، برای بررسی اولیهٔ تناسب. */
export const CIRCULATION_CM = 60;
/** فقط کالاهای بزرگ ردپایشان بررسی می‌شود؛ دکور و پرده در چیدمان حساب نمی‌شوند. */
const FOOTPRINT_CATEGORIES = new Set(["مبلمان", "فرش"]);
const DEFAULT_FOOTPRINT: Record<string, { widthCm: number; depthCm: number }> = {
  مبلمان: { widthCm: 200, depthCm: 90 },
  فرش: { widthCm: 200, depthCm: 300 },
};

export interface RoomDimensions {
  widthM?: number | null;
  lengthM?: number | null;
}

export interface LayoutItem {
  category: string;
  label: string;
  widthCm: number;
  depthCm: number;
  areaSqm: number;
  estimated: boolean; // اندازه از کاتالوگ نیامده و پیش‌فرض دسته است
}

export interface LayoutFit {
  roomAreaSqm?: number;
  items: LayoutItem[];
  usedAreaSqm: number;
  usageRatio?: number; // سهم مسیر آزاد که اشغال شده
  status: "unknown" | "fits" | "tight" | "overflow";
  message: string;
}

function footprintOf(item: ScenarioItem): { widthCm: number; depthCm: number; estimated: boolean } {
  if (item.product?.widthCm && item.product?.depthCm) {
    return {
      widthCm: item.product.widthCm,
      depthCm: item.product.depthCm,
      estimated: false,
    };
  }
  const fallback = DEFAULT_FOOTPRINT[item.category] ?? { widthCm: 100, depthCm: 100 };
  return { ...fallback, estimated: true };
}

/**
 * بررسی اولیهٔ تناسب چیدمان با ابعاد اتاق.
 * این یک سنجش مساحت است، نه چیدمان دقیق؛ برای هشدار زودهنگام طراحی شده است.
 */
export function evaluateLayoutFit(
  items: ScenarioItem[],
  room: RoomDimensions,
  areaSqm?: number | null
): LayoutFit {
  const relevant = items.filter(
    (item) => !item.preserved && FOOTPRINT_CATEGORIES.has(item.category)
  );
  const layoutItems: LayoutItem[] = relevant.map((item) => {
    const footprint = footprintOf(item);
    const areaSqmItem = (footprint.widthCm * footprint.depthCm * item.quantity) / 10_000;
    return {
      category: item.category,
      label: item.product?.name ?? item.label,
      widthCm: footprint.widthCm,
      depthCm: footprint.depthCm,
      areaSqm: Math.round(areaSqmItem * 10) / 10,
      estimated: footprint.estimated,
    };
  });

  const usedAreaSqm = layoutItems.reduce((sum, item) => sum + item.areaSqm, 0);
  const measuredArea =
    room.widthM && room.lengthM ? room.widthM * room.lengthM : undefined;
  const roomAreaSqm = measuredArea ?? (areaSqm && areaSqm > 0 ? areaSqm : undefined);

  if (!roomAreaSqm) {
    return {
      items: layoutItems,
      usedAreaSqm: Math.round(usedAreaSqm * 10) / 10,
      status: "unknown",
      message: "برای بررسی تناسب، ابعاد یا مساحت اتاق را وارد کنید.",
    };
  }

  // مساحت قابل استفاده با حاشیهٔ گردش دور اتاق.
  const marginArea =
    room.widthM && room.lengthM
      ? room.widthM * room.lengthM -
        Math.max(0, room.widthM - (CIRCULATION_CM * 2) / 100) *
          Math.max(0, room.lengthM - (CIRCULATION_CM * 2) / 100)
      : 0;
  const usableArea = Math.max(0.5, roomAreaSqm - marginArea);
  const usageRatio = usedAreaSqm / usableArea;

  if (usageRatio > 1) {
    return {
      roomAreaSqm,
      items: layoutItems,
      usedAreaSqm: Math.round(usedAreaSqm * 10) / 10,
      usageRatio: Math.round(usageRatio * 100) / 100,
      status: "overflow",
      message: `این چیدمان حدود ${Math.round(usedAreaSqm)} متر مربع می‌خواهد که از فضای قابل استفادهٔ ${Math.round(usableArea)} متری بیشتر است؛ یک آیتم را کوچک‌تر یا حذف کنید.`,
    };
  }

  if (usageRatio > 0.6) {
    return {
      roomAreaSqm,
      items: layoutItems,
      usedAreaSqm: Math.round(usedAreaSqm * 10) / 10,
      usageRatio: Math.round(usageRatio * 100) / 100,
      status: "tight",
      message: `چیدمان جا می‌شود اما ${Math.round(usageRatio * 100)}٪ فضای قابل استفاده را می‌گیرد؛ مسیر رفت‌وآمد باریک می‌شود.`,
    };
  }

  return {
    roomAreaSqm,
    items: layoutItems,
    usedAreaSqm: Math.round(usedAreaSqm * 10) / 10,
    usageRatio: Math.round(usageRatio * 100) / 100,
    status: "fits",
    message: "چیدمان با فضای اتاق و مسیر رفت‌وآمد سازگار است.",
  };
}
