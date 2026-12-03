import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextRequest, NextResponse } from "next/server";

const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

// POST /api/uploads — آپلود موقت عکس فضا و برگرداندن URL برای تحلیل و طراحی
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const files = form
    .getAll("images")
    .filter((value): value is File => value instanceof File && value.size > 0);

  if (files.length === 0) return NextResponse.json({ error: "عکسی ارسال نشد" }, { status: 400 });
  if (files.length > MAX_FILES) {
    return NextResponse.json({ error: "حداکثر پنج تصویر مجاز است" }, { status: 400 });
  }
  if (files.some((file) => !ALLOWED.has(file.type) || file.size > MAX_BYTES)) {
    return NextResponse.json(
      { error: "فرمت باید JPEG، PNG یا WebP و حداکثر ۱۰ مگابایت باشد" },
      { status: 400 }
    );
  }

  const dir = join(process.cwd(), "public", "uploads", "designs", randomUUID());
  await mkdir(dir, { recursive: true });

  const urls: string[] = [];
  for (const file of files) {
    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const filename = `${randomUUID()}.${extension}`;
    await writeFile(join(dir, filename), Buffer.from(await file.arrayBuffer()));
    urls.push(`/uploads/designs/${dir.split("/").pop()}/${filename}`);
  }

  return NextResponse.json({ urls }, { status: 201 });
}
