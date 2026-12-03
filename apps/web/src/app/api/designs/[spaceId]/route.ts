import { NextResponse } from "next/server";
import { loadDesign } from "@/lib/design-view";

export async function GET(_req: Request, { params }: { params: { spaceId: string } }) {
  const design = await loadDesign({ id: params.spaceId });
  if (!design) return NextResponse.json({ error: "طراحی یافت نشد" }, { status: 404 });
  return NextResponse.json({ design });
}
