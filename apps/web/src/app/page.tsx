import Link from "next/link";
import { Suspense } from "react";
import { DesignForm } from "@/components/design-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { faNumber, faToman } from "@/lib/format";
import {
  AUDIENCES,
  SAMPLE_SPECS,
  TIER_LABEL,
  buildSampleSummaries,
  type SampleAudience,
} from "@/lib/samples";

const STEPS = [
  {
    title: "فضا را معرفی کن",
    body: "نوع فضا، متراژ، ابعاد و عکس‌ها؛ هر چه دقیق‌تر، تصمیم دقیق‌تر.",
  },
  {
    title: "سه مسیر بگیر",
    body: "اقتصادی، استاندارد و پریمیوم؛ هر سه با تفکیک کالا، حمل، نصب و ذخیرهٔ احتیاطی.",
  },
  {
    title: "تصمیم را بسنج",
    body: "تیر پیشنهادی با دلیل، تناسب ابعاد، جایگزین ارزان‌تر و زمان تحویل تأمین‌کننده.",
  },
  {
    title: "با یک جمله تغییر بده",
    body: "«مبل را ارزان‌تر کن» یا «تعداد چراغ را ۳ کن»؛ نسخهٔ قبلی قابل بازگشت است.",
  },
  {
    title: "لینک را به اشتراک بگذار",
    body: "خانواده یا کارفرما بدون ثبت‌نام می‌بیند، تأیید می‌کند و برای مجری استعلام می‌رود.",
  },
];

function layoutBadge(status: string): { label: string; className: string } {
  if (status === "fits") return { label: "چیدمان سازگار", className: "bg-tile-50 text-tile-800" };
  if (status === "tight") return { label: "چیدمان فشرده", className: "bg-saffron-50 text-saffron-500" };
  if (status === "overflow") return { label: "نیازمند اصلاح", className: "bg-clay-50 text-clay-700" };
  return { label: "نیازمند ابعاد", className: "bg-plaster-200 text-ink/60" };
}

export default async function HomePage() {
  const summaries = await buildSampleSummaries();
  const hero = summaries.find((entry) => entry.spec.slug === "living-room-tehran") ?? summaries[0];
  const heroSample = hero.sample;

  return (
    <div className="min-h-screen bg-plaster-50 text-ink">
      <SiteHeader />

      <main>
        {/* قهرمان صفحه */}
        <section className="relative overflow-hidden border-b border-ink/10 bg-plaster-100">
          <div className="tile-motif pointer-events-none absolute inset-0 opacity-40" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-10 lg:pb-20 lg:pt-16">
            <div className="animate-rise">
              <span className="badge border-tile-200 bg-white/80 text-tile-800">
                <span className="h-2 w-2 rounded-full bg-clay-500" />
                کوپایلوت تصمیم طراحی داخلی برای بازار ایران
              </span>
              <h1 className="mt-6 text-4xl font-black leading-[1.3] text-ink sm:text-5xl lg:text-[3.4rem]">
                از عکس فضا تا
                <span className="relative mx-2 inline-block text-tile-700">
                  تصمیم قابل اجرا
                  <span className="absolute inset-x-0 -bottom-2 h-2 rounded-full bg-saffron-200/80" aria-hidden />
                </span>
                <br />
                با قیمت شفاف بازار ایران
              </h1>
              <p className="mt-7 max-w-xl text-base leading-9 text-ink/70 sm:text-lg">
                طرح‌یار برای معمار، مجری و خانواده یک زبان مشترک می‌سازد: سه مسیر طراحی با
                تفکیک هزینه، نقشهٔ شماتیک تناسب‌سنجی‌شده، جایگزین‌های هم‌دسته و فهرست خرید
                گروه‌بندی‌شده بر اساس تأمین‌کننده.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/#new" className="btn-primary">
                  ساخت طراحی برای فضای من
                </Link>
                <Link href="/samples" className="btn-ghost">
                  دیدن ده نمونهٔ تصمیم
                </Link>
              </div>
              <dl className="mt-10 grid max-w-xl grid-cols-3 divide-x divide-x-reverse divide-ink/10 rounded-3xl border border-ink/10 bg-white/70 px-2 py-4 backdrop-blur">
                <div className="px-3 text-center">
                  <dt className="text-[11px] font-bold text-ink/55">نمونهٔ تصمیم واقعی</dt>
                  <dd className="mt-1 text-2xl font-black text-tile-800 tnum">
                    {faNumber(SAMPLE_SPECS.length)}
                  </dd>
                </div>
                <div className="px-3 text-center">
                  <dt className="text-[11px] font-bold text-ink/55">مسیر بودجه در هر طراحی</dt>
                  <dd className="mt-1 text-2xl font-black text-tile-800 tnum">{faNumber(3)}</dd>
                </div>
                <div className="px-3 text-center">
                  <dt className="text-[11px] font-bold text-ink/55">گروه مخاطب</dt>
                  <dd className="mt-1 text-2xl font-black text-tile-800 tnum">{faNumber(3)}</dd>
                </div>
              </dl>
            </div>

            {/* برگهٔ تصمیم نمونه */}
            <div className="animate-rise lg:justify-self-end">
              <article className="card-flat overflow-hidden bg-white shadow-lift">
                <div className="flex items-center justify-between gap-3 border-b border-ink/10 bg-ink px-5 py-3 text-plaster-50">
                  <p className="text-xs font-extrabold">برگهٔ تصمیم · {hero.spec.title}</p>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-saffron-200">
                    مسیر {TIER_LABEL[heroSample.recommendedTier]}
                  </span>
                </div>
                <div className="grid gap-4 p-5 sm:grid-cols-[0.95fr_1.05fr]">
                  <div className="rounded-2xl border border-ink/10 bg-plaster-100 p-2">
                    <div
                      className="[&>svg]:h-auto [&>svg]:w-full"
                      dangerouslySetInnerHTML={{ __html: heroSample.planSvg }}
                    />
                  </div>
                  <div className="flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold text-ink/50">جمع با خدمات</p>
                      <p className="mt-1 text-2xl font-black text-ink tnum">
                        {faToman(heroSample.breakdown.totalToman)}
                        <span className="mr-1 text-xs font-bold text-ink/50">تومان</span>
                      </p>
                      <p className="mt-1 text-xs leading-6 text-ink/60">
                        {heroSample.fit.status === "within"
                          ? `${faToman(heroSample.fit.remainingToman ?? 0)} تومان از بودجه باقی است.`
                          : heroSample.fit.status === "over"
                            ? `${faToman(heroSample.fit.overByToman ?? 0)} تومان بیش از بودجه.`
                            : "سقف بودجه‌ای تعیین نشده است."}
                      </p>
                    </div>
                    <ul className="space-y-2 text-xs leading-6 text-ink-soft">
                      {heroSample.decisions.slice(0, 3).map((decision) => (
                        <li key={decision.title} className="flex gap-2">
                          <span
                            className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                              decision.tone === "warn" ? "bg-clay-500" : "bg-tile-500"
                            }`}
                            aria-hidden
                          />
                          <span>
                            <strong className="font-extrabold">{decision.title}:</strong>{" "}
                            {decision.detail}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/samples/${hero.spec.slug}`}
                      className="text-xs font-extrabold text-tile-700 hover:text-tile-900"
                    >
                      دیدن برگهٔ کامل ←
                    </Link>
                  </div>
                </div>
              </article>
              <p className="mt-3 text-center text-[11px] text-ink/45">
                نقشهٔ شماتیک بر اساس ابعاد اتاق و ردپای کالا؛ جایگزین رندر فوتورئال نیست.
              </p>
            </div>
          </div>
        </section>

        {/* مخاطبان */}
        <section className="mx-auto max-w-7xl px-5 py-16 lg:px-10" aria-labelledby="audiences-title">
          <div className="max-w-2xl">
            <p className="eyebrow">یک زبان مشترک برای سه گروه</p>
            <h2 id="audiences-title" className="mt-2 text-3xl font-black sm:text-4xl">
              معمار، مجری و خانواده؛ هر سه یک برگهٔ تصمیم را می‌بینند
            </h2>
            <p className="mt-4 text-sm leading-8 text-ink/65">
              هر نمونهٔ تصمیم برچسب مخاطب دارد و از همان‌جا می‌شود به فهرست ویژهٔ هر گروه،
              برگهٔ کامل تصمیم و فرم ساخت طراحی مشابه رفت.
            </p>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {(Object.keys(AUDIENCES) as SampleAudience[]).map((key) => {
              const audience = AUDIENCES[key];
              const count = SAMPLE_SPECS.filter((spec) => spec.audience.includes(key)).length;
              return (
                <Link
                  key={key}
                  href={audience.href}
                  className="card group flex flex-col p-6 transition hover:-translate-y-1 hover:border-tile-300"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-tile-50 text-2xl text-tile-700">
                    {audience.icon}
                  </span>
                  <h3 className="mt-5 text-xl font-black">{audience.label}</h3>
                  <p className="mt-2 flex-1 text-sm leading-8 text-ink/65">{audience.blurb}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4 text-xs font-bold">
                    <span className="text-ink/50">{faNumber(count)} نمونهٔ مرتبط</span>
                    <span className="text-tile-700 transition group-hover:text-tile-900">
                      دیدن نمونه‌ها ←
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ده نمونهٔ تصمیم */}
        <section className="border-y border-ink/10 bg-plaster-100" aria-labelledby="samples-title">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="eyebrow">دیتا ماک‌آپ محصول</p>
                <h2 id="samples-title" className="mt-2 text-3xl font-black sm:text-4xl">
                  ده نمونه از خروجی تصمیم‌هایی که گرفته شده
                </h2>
                <p className="mt-4 text-sm leading-8 text-ink/65">
                  هر نمونه از همان موتور واقعی قیمت‌گذاری، تناسب چیدمان، جایگزین و تأمین
                  ساخته شده است؛ اعداد ساختگیِ جدا از محصول نیستند.
                </p>
              </div>
              <Link href="/samples" className="btn-ghost">
                همهٔ نمونه‌ها با فیلتر مخاطب
              </Link>
            </div>

            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {summaries.map(({ spec, sample }, index) => {
                const badge = layoutBadge(sample.layoutStatus);
                return (
                  <Link
                    key={spec.slug}
                    href={`/samples/${spec.slug}`}
                    className="card group flex flex-col overflow-hidden p-0 transition hover:-translate-y-1 hover:shadow-lift"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-ink/10 bg-white px-5 py-3">
                      <span className="text-[11px] font-extrabold text-clay-600">
                        نمونهٔ {faNumber(index + 1)}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[11px] font-bold text-ink/45">
                        {spec.city} · {spec.roomType} · {faNumber(spec.areaSqm)} متر مربع
                      </p>
                      <h3 className="mt-1 text-lg font-black group-hover:text-tile-700">
                        {spec.title}
                      </h3>
                      <p className="mt-2 flex-1 text-xs leading-7 text-ink/60">{spec.summary}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {spec.audience.map((key) => (
                          <span key={key} className="badge">
                            {AUDIENCES[key].short}
                          </span>
                        ))}
                        <span className="badge bg-tile-50 text-tile-800">سبک {spec.style}</span>
                      </div>
                      <div className="mt-5 flex items-end justify-between border-t border-ink/10 pt-4">
                        <div>
                          <p className="text-[11px] font-bold text-ink/45">
                            مسیر {TIER_LABEL[sample.recommendedTier]} · جمع با خدمات
                          </p>
                          <p className="mt-0.5 text-lg font-black tnum">
                            {faToman(sample.breakdown.totalToman)}
                            <span className="mr-1 text-[11px] font-bold text-ink/45">تومان</span>
                          </p>
                        </div>
                        <span className="text-xs font-extrabold text-tile-700">برگهٔ تصمیم ←</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* مسیر تصمیم */}
        <section id="how" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-16 lg:px-10" aria-labelledby="how-title">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="eyebrow">مسیر تصمیم‌گیری</p>
              <h2 id="how-title" className="mt-2 text-3xl font-black sm:text-4xl">
                پنج قدم از حدس به تصمیم
              </h2>
              <p className="mt-4 text-sm leading-8 text-ink/65">
                طرح‌یار جای «الهام» را با «تصمیم قابل دفاع» عوض می‌کند: هر عدد قابل ردیابی
                است و هر فرض، شفاف نوشته می‌شود.
              </p>
              <Link href="/#new" className="btn-primary mt-7">
                شروع با فضای من
              </Link>
            </div>
            <ol className="space-y-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="card-flat flex gap-4 p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-clay-50 text-sm font-black text-clay-600 tnum">
                    {faNumber(index + 1)}
                  </span>
                  <div>
                    <h3 className="font-extrabold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-7 text-ink/60">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* فرم ساخت */}
        <section id="new" className="scroll-mt-6 border-t border-ink/10 bg-plaster-100 py-16">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:px-10">
            <div>
              <p className="eyebrow">شروع کنید</p>
              <h2 className="mt-2 text-3xl font-black sm:text-4xl">
                بریف خودت را بنویس، سه مسیر را مقایسه کن
              </h2>
              <p className="mt-4 text-sm leading-8 text-ink/65">
                اگر از یک نمونهٔ آماده شروع می‌کنی، همان صفحه دکمهٔ «ساخت طراحی مشابه» دارد
                که این فرم را با متراژ، سبک و بودجهٔ همان نمونه پیش‌پر می‌کند.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-ink/70">
                <li className="flex gap-2">
                  <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-tile-500" aria-hidden />
                  اعداد و مبالغ فارسی، بدون واحدهای گنگ
                </li>
                <li className="flex gap-2">
                  <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-tile-500" aria-hidden />
                  هشدار صادقانه وقتی بودجه یا ابعاد کافی نیست
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-tile-500" aria-hidden />
                  لینک اشتراک فقط‌خواندنی برای خانواده، کارفرما یا مجری
                </li>
              </ul>
            </div>
            <Suspense fallback={<div className="card h-96 animate-pulse bg-white/60" />}>
              <DesignForm />
            </Suspense>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
