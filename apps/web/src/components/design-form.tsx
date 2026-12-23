"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const STYLES = ["مینیمال", "مدرن", "اسکاندیناوی", "کلاسیک", "لوکس"];
const ROOM_TYPES = [
  "پذیرایی",
  "نشیمن",
  "اتاق خواب",
  "اتاق کودک",
  "دفتر کار",
  "کافه",
  "لابی ساختمان",
  "واحد اجاره‌ای",
  "اقامتگاه کوتاه‌مدت",
];

const STAGES = [
  "بارگذاری عکس‌ها",
  "تحلیل فضا و سبک",
  "ساخت سه مسیر بودجه",
  "تناسب‌سنجی چیدمان",
  "ثبت برگهٔ تصمیم",
];

export function DesignForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [roomType, setRoomType] = useState("پذیرایی");
  const [extraRoom, setExtraRoom] = useState<string | null>(null);
  const [areaSqm, setAreaSqm] = useState("35");
  const [widthM, setWidthM] = useState("");
  const [lengthM, setLengthM] = useState("");
  const [style, setStyle] = useState("مینیمال");
  const [budgetMax, setBudgetMax] = useState("");
  const [mustKeep, setMustKeep] = useState("");
  const [notes, setNotes] = useState("");
  const [email, setEmail] = useState("");
  const [spaceTitle, setSpaceTitle] = useState("پذیرایی خانه");
  const [images, setImages] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");

  // پیش‌پر کردن فرم از لینک نمونه‌ها: /?room=...&area=...&style=...&budget=...
  useEffect(() => {
    const room = searchParams.get("room");
    const area = searchParams.get("area");
    const width = searchParams.get("width");
    const length = searchParams.get("length");
    const prefStyle = searchParams.get("style");
    const budget = searchParams.get("budget");
    const keep = searchParams.get("keep");
    const title = searchParams.get("title");

    if (room) {
      setRoomType(room);
      setExtraRoom(ROOM_TYPES.includes(room) ? null : room);
    }
    if (area) setAreaSqm(area);
    if (width) setWidthM(width);
    if (length) setLengthM(length);
    if (prefStyle && STYLES.includes(prefStyle)) setStyle(prefStyle);
    if (budget) setBudgetMax(budget);
    if (keep) setMustKeep(keep);
    if (title) setSpaceTitle(title);
  }, [searchParams]);

  async function createDesign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      let photoUrls: string[] = [];
      if (images && images.length > 0) {
        setStage(STAGES[0]);
        const form = new FormData();
        Array.from(images).forEach((image) => form.append("images", image));
        const upload = await fetch("/api/uploads", { method: "POST", body: form });
        if (!upload.ok) throw new Error("upload_failed");
        photoUrls = ((await upload.json()).urls as string[]) ?? [];
      }

      setStage(STAGES[1]);
      const response = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          title: spaceTitle,
          roomType,
          usage: "FAMILY_HOME",
          areaSqm: Number(areaSqm) || undefined,
          widthM: Number(widthM) || undefined,
          lengthM: Number(lengthM) || undefined,
          styleTags: [style],
          budgetMaxToman: Number(budgetMax) || undefined,
          mustKeep: mustKeep
            .split(/[,،]/)
            .map((item) => item.trim())
            .filter(Boolean),
          notes: notes || undefined,
          photoUrls,
        }),
      });
      if (!response.ok) throw new Error("design_failed");
      setStage(STAGES[4]);
      const data = await response.json();
      router.push(`/design/${data.design.spaceId}`);
    } catch {
      setStage("");
      setError("ساخت طراحی انجام نشد. اطلاعات و اتصال را بررسی کنید و دوباره تلاش کنید.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={createDesign}
      className="card p-6 md:p-8"
      aria-labelledby="new-design-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">بریف کوتاه، تصمیم روشن</p>
          <h2 id="new-design-title" className="mt-2 text-2xl font-black text-ink">
            فضای خودت را بساز
          </h2>
          <p className="mt-2 text-sm leading-7 text-ink/60">
            فقط چند سؤال ضروری؛ خروجی سه مسیر قیمت‌گذاری‌شده با نقشهٔ شماتیک و فهرست خرید است.
          </p>
        </div>
        <span className="badge bg-tile-50 text-tile-800">بدون هزینه در نسخهٔ آزمایشی</span>
      </div>

      <fieldset className="mt-7">
        <legend className="text-sm font-extrabold text-tile-800">۱. فضا</legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold text-ink-soft">
            نام فضا
            <input
              value={spaceTitle}
              onChange={(event) => setSpaceTitle(event.target.value)}
              className="field"
              required
            />
          </label>
          <label className="block text-sm font-bold text-ink-soft">
            نوع فضا
            <select
              value={roomType}
              onChange={(event) => setRoomType(event.target.value)}
              className="field"
            >
              {(extraRoom ? [...ROOM_TYPES, extraRoom] : ROOM_TYPES).map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-bold text-ink-soft">
            مساحت تقریبی (متر مربع)
            <input
              type="number"
              min="1"
              inputMode="numeric"
              value={areaSqm}
              onChange={(event) => setAreaSqm(event.target.value)}
              className="field"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-bold text-ink-soft">
              عرض (متر)
              <input
                type="number"
                min="1"
                step="0.1"
                inputMode="decimal"
                value={widthM}
                onChange={(event) => setWidthM(event.target.value)}
                placeholder="اختیاری"
                className="field"
              />
            </label>
            <label className="block text-sm font-bold text-ink-soft">
              طول (متر)
              <input
                type="number"
                min="1"
                step="0.1"
                inputMode="decimal"
                value={lengthM}
                onChange={(event) => setLengthM(event.target.value)}
                placeholder="اختیاری"
                className="field"
              />
            </label>
          </div>
        </div>
      </fieldset>

      <fieldset className="mt-7">
        <legend className="text-sm font-extrabold text-tile-800">۲. سلیقه و بودجه</legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold text-ink-soft">
            سبک مورد علاقه
            <select
              value={style}
              onChange={(event) => setStyle(event.target.value)}
              className="field"
            >
              {STYLES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-bold text-ink-soft">
            سقف بودجه (تومان)
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={budgetMax}
              onChange={(event) => setBudgetMax(event.target.value)}
              placeholder="اختیاری؛ مثلاً 60000000"
              className="field"
            />
          </label>
          <label className="block text-sm font-bold text-ink-soft sm:col-span-2">
            مواردی که باید حفظ شوند
            <input
              value={mustKeep}
              onChange={(event) => setMustKeep(event.target.value)}
              placeholder="با ویرگول جدا کنید؛ مثلاً مبل فعلی، کتابخانه"
              className="field"
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="mt-7">
        <legend className="text-sm font-extrabold text-tile-800">۳. عکس و تماس</legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold text-ink-soft">
            ایمیل شما
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              className="field text-left"
            />
          </label>
          <label className="block text-sm font-bold text-ink-soft">
            عکس‌های فضا (حداکثر ۵ فایل)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => setImages(event.target.files)}
              className="mt-2 block w-full rounded-2xl border border-dashed border-ink/20 bg-plaster-50 px-4 py-3 text-xs text-ink/60 file:mr-3 file:rounded-full file:border-0 file:bg-tile-50 file:px-4 file:py-2 file:text-xs file:font-bold file:text-tile-800"
            />
          </label>
          <label className="block text-sm font-bold text-ink-soft sm:col-span-2">
            توضیحات تکمیلی
            <input
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="حس‌وحال فضا، محدودیت‌ها یا الهام مورد نظر"
              className="field"
            />
          </label>
        </div>
      </fieldset>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-6 text-ink/50">
          خروجی: سه مسیر اقتصادی، استاندارد و پریمیوم + نقشهٔ شماتیک + فهرست خرید.
        </p>
        <button type="submit" disabled={loading} className="btn-primary sm:min-w-56">
          {loading ? "در حال ساخت طراحی…" : "ساخت سه مسیر طراحی"}
        </button>
      </div>

      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 rounded-2xl border border-tile-200 bg-tile-50 px-4 py-4"
        >
          <p className="text-sm font-extrabold text-tile-800">{stage}</p>
          <ol className="mt-3 grid gap-1 text-xs text-tile-800/70 sm:grid-cols-5">
            {STAGES.map((item, index) => (
              <li
                key={item}
                className={item === stage ? "font-extrabold text-tile-900" : ""}
              >
                {index + 1}. {item}
              </li>
            ))}
          </ol>
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700"
        >
          {error}
        </p>
      )}
    </form>
  );
}
