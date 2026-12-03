import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({
  vendor: z.string().trim().min(1).max(120),
  contact: z.string().trim().min(5).max(200),
  note: z.string().trim().max(1_000).optional(),
});

// POST — درخواست استعلام قیمت از تأمین‌کننده برای یک طراحی
export async function POST(req: NextRequest, { params }: { params: { spaceId: string } }) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "ورودی نامعتبر" }, { status: 400 });

  const space = await db.space.findUnique({ where: { id: params.spaceId }, select: { id: true } });
  if (!space) return NextResponse.json({ error: "طراحی یافت نشد" }, { status: 404 });

  const quote = await db.supplierQuote.create({
    data: {
      spaceId: space.id,
      vendor: parsed.data.vendor,
      contact: parsed.data.contact,
      note: parsed.data.note,
    },
  });
  return NextResponse.json(
    { quote: { id: quote.id, vendor: quote.vendor, status: quote.status, createdAt: quote.createdAt } },
    { status: 201 }
  );
}
