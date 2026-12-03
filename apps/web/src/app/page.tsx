"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-teal-400 focus:ring-4 focus:ring-teal-100";

const STYLES = ["مینیمال", "مدرن", "اسکاندیناوی", "کلاسیک", "لوکس"];

export default function HomePage() {
  const router = useRouter();
  const [roomType, setRoomType] = useState("پذیرایی");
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

  async function createDesign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      let photoUrls: string[] = [];
      if (images && images.length > 0) {
        setStage("در حال آپلود عکس‌ها...");
        const form = new FormData();
        Array.from(images).forEach((image) => form.append("images", image));
        const upload = await fetch("/api/uploads", { method: "POST", body: form });
        if (!upload.ok) throw new Error("upload_failed");
        photoUrls = ((await upload.json()).urls as string[]) ?? [];
      }

      setStage("در حال تحلیل فضا و ساخت سه مسیر...");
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
          mustKeep: mustKeep.split(/[,،]/).map((item) => item.trim()).filter(Boolean),
          notes: notes || undefined,
          photoUrls,
        }),
      });
      if (!response.ok) throw new Error("design_failed");
      const data = await response.json();
      router.push(`/design/${data.design.spaceId}`);
    } catch {
      setStage("");
      setError("ساخت طراحی انجام نشد. اطلاعات و اتصال را بررسی کنید.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8fc] text-slate-900">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[420px] bg-[radial-gradient(circle_at_15%_0%,#c4b5fd_0,transparent_34%),radial-gradient(circle_at_85%_0%,#99f6e4_0,transparent_38%)] opacity-70" />
      <nav className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-7 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-lg text-white shadow-lg shadow-slate-300">ط</div>
          <div><p className="font-black tracking-tight">طرح‌یار</p><p className="text-xs text-slate-500">طراحی با تصمیم بهتر</p></div>
        </div>
        <span className="rounded-full border border-white/80 bg-white/60 px-4 py-2 text-xs font-medium text-slate-600 backdrop-blur">نسخهٔ آزمایشی</span>
      </nav>

      <section className="relative mx-auto grid max-w-7xl gap-12 px-6 pb-16 pt-12 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:px-10 lg:pt-20">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/70 px-4 py-2 text-xs font-bold text-teal-700 shadow-sm backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-teal-400" /> طراحی، قیمت و فهرست خرید در یک جا
          </div>
          <h1 className="max-w-2xl text-5xl font-black leading-[1.15] tracking-tight md:text-7xl">
            فضایت را<br /><span className="text-teal-600">تصمیم‌پذیر</span> کن.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            عکس فضا را بفرست، سه مسیر طراحی با قیمت شفاف بگیر، با یک جمله تغییر بده و برای تأمین‌کننده استعلام بگیر.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-600">
            <li>• تفکیک هزینهٔ کالا، حمل، نصب و ذخیرهٔ احتیاطی</li>
            <li>• نقشهٔ شماتیک با بررسی تناسب ابعاد اتاق</li>
            <li>• تغییر سناریو با دستور فارسی و تاریخچهٔ نسخه</li>
            <li>• لینک اشتراک برای خانواده و طراح</li>
          </ul>
        </div>

        <form onSubmit={createDesign} className="rounded-[2rem] border border-white bg-white/90 p-6 shadow-2xl shadow-slate-200/80 backdrop-blur-xl md:p-8">
          <div className="mb-7 flex items-center justify-between">
            <div><h2 className="text-xl font-black">فضای شما</h2><p className="mt-1 text-sm text-slate-500">بریف کوتاه طراحی را کامل کن</p></div>
            <span className="text-2xl text-teal-500">+</span>
          </div>
          <div className="space-y-5">
            <label className="block text-sm font-bold">نوع فضا<input value={roomType} onChange={(e) => setRoomType(e.target.value)} className={inputClass} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold">مساحت تقریبی (م²)<input type="number" min="1" value={areaSqm} onChange={(e) => setAreaSqm(e.target.value)} className={inputClass} /></label>
              <label className="block text-sm font-bold">سبک مورد علاقه
                <select value={style} onChange={(e) => setStyle(e.target.value)} className={inputClass}>
                  {STYLES.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold">عرض اتاق (متر)<input type="number" min="1" step="0.1" value={widthM} onChange={(e) => setWidthM(e.target.value)} placeholder="اختیاری" className={inputClass} /></label>
              <label className="block text-sm font-bold">طول اتاق (متر)<input type="number" min="1" step="0.1" value={lengthM} onChange={(e) => setLengthM(e.target.value)} placeholder="اختیاری" className={inputClass} /></label>
            </div>
            <label className="block text-sm font-bold">مواردی که باید حفظ شوند<input value={mustKeep} onChange={(e) => setMustKeep(e.target.value)} placeholder="مثلاً مبل فعلی، کتابخانه" className={inputClass} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold">سقف بودجه (تومان)<input type="number" min="0" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} placeholder="اختیاری" className={inputClass} /></label>
              <label className="block text-sm font-bold">نام فضای ذخیره‌شده<input value={spaceTitle} onChange={(e) => setSpaceTitle(e.target.value)} className={inputClass} /></label>
            </div>
            <label className="block text-sm font-bold">توضیحات تکمیلی<input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="حس‌وحال فضا" className={inputClass} /></label>
            <label className="block text-sm font-bold">ایمیل شما<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></label>
            <label className="block text-sm font-bold">عکس‌های فضا (JPEG/PNG/WebP، حداکثر ۵)<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setImages(e.target.files)} className="mt-2 block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm" /></label>
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-slate-950 px-5 py-4 font-bold text-white shadow-xl shadow-slate-300 transition hover:-translate-y-0.5 hover:bg-teal-700 disabled:cursor-wait disabled:opacity-60">
              {loading ? "در حال ساخت طراحی..." : "ساخت سه مسیر طراحی"}
            </button>
            {loading && <div role="status" className="rounded-xl bg-teal-50 px-4 py-3 text-sm font-bold text-teal-800">{stage}</div>}
            {error && <p role="alert" className="text-sm font-medium text-rose-600">{error}</p>}
          </div>
        </form>
      </section>
    </main>
  );
}
