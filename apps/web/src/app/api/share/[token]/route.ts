import { NextResponse } from "next/server";
import { loadDesign } from "@/lib/design-view";

// GET /api/share/[token] — نمای فقط‌خواندنی برای خانواده/طراح، بدون ایمیل صاحب طراحی
export async function GET(_req: Request, { params }: { params: { token: string } }) {
  const design = await loadDesign({ shareToken: params.token });
  if (!design) return NextResponse.json({ error: "لینک معتبر نیست" }, { status: 404 });
  return NextResponse.json({ design });
}
