import type { ScenarioItem } from "@/lib/types";

const PX_PER_M = 40;
const PAD = 24;

export interface PlanBlock {
  label: string;
  category: string;
  x: number;
  y: number;
  w: number;
  h: number;
  preserved: boolean;
}

export interface PlanDrawing {
  width: number;
  height: number;
  roomWidth: number;
  roomHeight: number;
  blocks: PlanBlock[];
  overflow: boolean;
  note: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * چیدمان شماتیک دو‌بعدی: مبلمان از دیوار بالا، فرش در مرکز، بقیه در حاشیه.
 * این یک «نقشهٔ شماتیک» است، نه رندر فوتورئال؛ هدف بررسی تناسب است.
 */
export function buildPlanDrawing(
  items: ScenarioItem[],
  widthM: number,
  lengthM: number
): PlanDrawing {
  const roomW = Math.max(1, widthM) * PX_PER_M;
  const roomH = Math.max(1, lengthM) * PX_PER_M;

  const furniture = items.filter(
    (item) => !item.preserved && item.category === "مبلمان"
  );
  const rugs = items.filter((item) => !item.preserved && item.category === "فرش");
  const rest = items.filter(
    (item) => !item.preserved && !["مبلمان", "فرش"].includes(item.category)
  );

  const blocks: PlanBlock[] = [];
  let overflow = false;

  // فرش در مرکز.
  let rugX = PAD;
  let rugY = PAD;
  for (const rug of rugs) {
    const w = Math.min(roomW - PAD * 2, (rug.product?.widthCm ?? 200) / 2.5);
    const h = Math.min(roomH - PAD * 2, (rug.product?.depthCm ?? 300) / 2.5);
    rugX = PAD + (roomW - PAD * 2 - w) / 2;
    rugY = PAD + (roomH - PAD * 2 - h) / 2;
    blocks.push({
      label: rug.product?.name ?? rug.label,
      category: rug.category,
      x: rugX,
      y: rugY,
      w,
      h,
      preserved: false,
    });
  }

  // مبلمان چیده‌شده از دیوار بالا.
  let cursorX = PAD;
  let cursorY = PAD;
  for (const item of furniture) {
    const w = ((item.product?.widthCm ?? 200) / 100) * PX_PER_M;
    const h = ((item.product?.depthCm ?? 90) / 100) * PX_PER_M;
    if (cursorX + w > roomW - PAD) {
      cursorX = PAD;
      cursorY += h + 10;
    }
    if (cursorY + h > roomH - PAD) overflow = true;
    blocks.push({
      label: item.product?.name ?? item.label,
      category: item.category,
      x: cursorX,
      y: cursorY,
      w,
      h,
      preserved: false,
    });
    cursorX += w + 10;
  }

  // بقیهٔ اقلام در نوار پایین، به‌صورت نمادین.
  let restX = PAD;
  const restY = roomH - PAD - 26;
  for (const item of [...rest, ...items.filter((entry) => entry.preserved)]) {
    const w = 46;
    if (restX + w > roomW - PAD) break;
    blocks.push({
      label: item.label,
      category: item.category,
      x: restX,
      y: restY,
      w,
      h: 26,
      preserved: Boolean(item.preserved),
    });
    restX += w + 6;
  }

  return {
    width: roomW + PAD * 2,
    height: roomH + PAD * 2,
    roomWidth: roomW,
    roomHeight: roomH,
    blocks,
    overflow,
    note: overflow
      ? "مبلمان از فضای اتاق بیرون می‌زند؛ اندازه یا تعداد را کم کنید."
      : "چیدمان شماتیک بر اساس ردپای کالاها و ابعاد واردشده.",
  };
}

export function planDrawingToSvg(drawing: PlanDrawing, title: string): string {
  const fill: Record<string, string> = {
    مبلمان: "#0f766e",
    فرش: "#e2e8f0",
    نورپردازی: "#f59e0b",
    پرده: "#6366f1",
    دکور: "#94a3b8",
    "حفظ‌شده": "#cbd5e1",
  };

  const blocks = drawing.blocks
    .map((block) => {
      const color = fill[block.category] ?? "#94a3b8";
      const text = escapeXml(block.label.slice(0, 22));
      return `<g><rect x="${block.x}" y="${block.y}" width="${block.w}" height="${block.h}" rx="4" fill="${color}" fill-opacity="${block.preserved ? 0.35 : 0.85}" stroke="${color}" stroke-width="1.5"${block.preserved ? ' stroke-dasharray="5 4"' : ""}/><text x="${block.x + 6}" y="${block.y + 16}" font-family="sans-serif" font-size="10" fill="#0f172a">${text}</text></g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${drawing.width}" height="${drawing.height + 34}" viewBox="0 0 ${drawing.width} ${drawing.height + 34}" role="img" aria-label="${escapeXml(title)}">
<rect width="100%" height="100%" fill="#ffffff"/>
<text x="${PAD}" y="18" font-family="sans-serif" font-size="13" font-weight="700" fill="#0f172a">${escapeXml(title)}</text>
<rect x="${PAD}" y="${PAD}" width="${drawing.roomWidth}" height="${drawing.roomHeight}" fill="#f8fafc" stroke="#334155" stroke-width="3"/>
${blocks}
<text x="${PAD}" y="${drawing.height + 26}" font-family="sans-serif" font-size="10" fill="#64748b">${escapeXml(drawing.note)}</text>
</svg>`;
}
