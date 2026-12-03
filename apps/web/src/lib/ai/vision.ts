import type { SpacePhotoAnalysis } from "@/lib/types";

const VISION_MODEL = process.env.OPENAI_VISION_MODEL ?? "gpt-4o-mini";
const TIMEOUT_MS = 20_000;

const SYSTEM_PROMPT = `You analyse photos of Iranian residential interiors for an interior design tool.
Return strict JSON with keys: roomType (Persian), estimatedAreaSqm (number, optional),
lightingCondition ("low"|"medium"|"high"), existingItems (Persian string array),
issues (Persian string array). Never invent furniture you cannot see.`;

/** تحلیل مبتنی بر قواعد، وقتی مدل بینایی در دسترس نیست. صادقانه با منبع heuristic. */
export function heuristicAnalysis(roomType: string, areaSqm?: number): SpacePhotoAnalysis {
  const issues: string[] = [];
  if (!areaSqm) issues.push("مساحت اتاق مشخص نیست؛ برای بررسی چیدمان آن را وارد کنید.");
  return {
    roomType,
    estimatedAreaSqm: areaSqm,
    lightingCondition: "medium",
    existingItems: [],
    issues,
    source: "heuristic",
  };
}

async function callVisionModel(imageUrl: string, roomType: string): Promise<SpacePhotoAnalysis | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: VISION_MODEL,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: [
              { type: "text", text: `The user says this room is: ${roomType}. Analyse the photo.` },
              { type: "image_url", image_url: { url: imageUrl } },
            ],
          },
        ],
      }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content) as Partial<SpacePhotoAnalysis>;
    return {
      roomType: typeof parsed.roomType === "string" ? parsed.roomType : roomType,
      estimatedAreaSqm:
        typeof parsed.estimatedAreaSqm === "number" ? parsed.estimatedAreaSqm : undefined,
      lightingCondition:
        parsed.lightingCondition === "low" ||
        parsed.lightingCondition === "medium" ||
        parsed.lightingCondition === "high"
          ? parsed.lightingCondition
          : "medium",
      existingItems: Array.isArray(parsed.existingItems)
        ? parsed.existingItems.filter((item): item is string => typeof item === "string").slice(0, 20)
        : [],
      issues: Array.isArray(parsed.issues)
        ? parsed.issues.filter((item): item is string => typeof item === "string").slice(0, 10)
        : [],
      source: "vision",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * تحلیل بصری عکس فضا — مرحله "spatial understanding".
 * اگر مدل بینایی خطا بدهد یا کلید تنظیم نشده باشد، تحلیل heuristic برمی‌گردد
 * تا مسیر طراحی متوقف نشود؛ فیلد source نشان می‌دهد کدام مسیر استفاده شده است.
 */
export async function analyzeSpacePhoto(
  photoUrl: string,
  roomType = "پذیرایی",
  areaSqm?: number
): Promise<SpacePhotoAnalysis> {
  const fromModel = await callVisionModel(photoUrl, roomType);
  return fromModel ?? heuristicAnalysis(roomType, areaSqm);
}
