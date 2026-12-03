import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({ approved: z.boolean() });

// PATCH — تأیید یا رد یک آیتم توسط خانواده/طراح
export async function PATCH(req: NextRequest, { params }: { params: { spaceId: string; itemId: string } }) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });

  const item = await db.scenarioItem.findFirst({
    where: { id: params.itemId, scenario: { spaceId: params.spaceId } },
  });
  if (!item) return NextResponse.json({ error: "آیتم یافت نشد" }, { status: 404 });

  const updated = await db.scenarioItem.update({
    where: { id: item.id },
    data: { approved: parsed.data.approved },
  });
  return NextResponse.json({ item: { id: updated.id, approved: updated.approved } });
}
