import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { faDecimal, faNumber, faToman, faTomanWithUnit } from "@/lib/format";
import {
  AUDIENCES,
  SAMPLE_SPECS,
  TIER_LABEL,
  buildSampleSummaries,
  isSampleAudience,
  type SampleAudience,
} from "@/lib/samples";

export const metadata: Metadata = {
  title: "ده نمونهٔ خروجی تصمیم — طرح‌یار",
  description:
    "ده نمونهٔ واقعی از خروجی موتور طرح‌یار برای معماران، سازندگان و خانواده‌ها: سه مسیر قیمت، نقشهٔ شماتیک، جایگزین و فهرست تأمین.",
};

const layoutText: Record<string, { label: string; className: string }> = {
  fits: { label: "چیدمان سازگار", className: "bg-tile-50 text-tile-800" },
  tight: { label: "چیدمان فشرده", className: "bg-saffron-50 text-saffron-500" },
  overflow: { label: "نیازمند اصلاح", className: "bg-clay-50 text-clay-700" },
  unknown: { label: "نیازمند ابعاد", className: "bg-plaster-200 text-ink/60" },
};

export default async function SamplesPage({
  searchParams,
}: {
  searchParams?: { audience?: string };
}) {
  const active: SampleAudience | null = isSampleAudience(searchParams?.audience)
    ? searchParams!.audience!
    : null;
  const summaries = await buildSampleSummaries();
  const visible = active
    ? summaries.filter(({ spec }) => spec.audience.includes(active))
    : summaries;

  const totalArea = SAMPLE_SPECS.reduce((sum, spec) => sum + spec.areaSqm, 0);
  const avgArea = totalArea / SAMPLE_SPECS.length;
  const totalRecommended = summaries.reduce(
    (sum, { sample }) => sum + sample.breakdown.totalToman,
    0
  );
  const tierCounts = summaries.reduce<Record<string, number>>((counts, { sample }) => {
    counts[sample.recommendedTier] = (counts[sample.recommendedTier] ?? 0) + 1;
    return counts;
  }, {});
  const leadTimes = summaries
    .map(({ sample }) => sample.procurement.maxLeadTimeDays)
    .filter((days): days is number => typeof days === "number");
  const avgLead = leadTimes.length
    ? leadTimes.reduce((sum, days) => sum + days, 0) / leadTimes.length
    : 0;
  const alternativeCount = summaries.reduce(
    (sum, { sample }) => sum + sample.alternatives.length,
    0
  );

  return (
    <div className="min-h-screen bg-plaster-50 text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-12 lg:px-10">
        <nav aria-label="مسیر" className="text-xs font-bold text-ink/45">
          <Link href="/" className="hover:text-tile-700">خانه</Link>
          <span className="mx-2">/</span>
          <span className="text-ink/70">نمونه‌های تصمیم</span>
        </nav>

        <header className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="eyebrow">دیتا ماک‌آپ ده‌نمونه‌ای</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl lg:text-5xl">
              ده نمونه از خروجی تصمیم‌های طرح‌یار
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-8 text-ink/65 sm:text-base">
              هر برگه از موتور واقعی محصول ساخته شده است: سه تیر بودجه، تیر پیشنهادی با دلیل،
              تناسب چیدمان، جایگزین هم‌دسته، تغییر با یک جمله و فهرست تأمین. برای دیدن جزئیات
              هر تصمیم روی کارت آن بروید.
            </p>
            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="فیلتر مخاطب">
              <Link
                href="/samples"
                aria-current={!active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                  !active
                    ? "bg-ink text-plaster-50"
                    : "border border-ink/15 bg-white text-ink/70 hover:border-tile-400 hover:text-tile-700"
                }`}
              >
                همه ({faNumber(SAMPLE_SPECS.length)})
              </Link>
              {(Object.keys(AUDIENCES) as SampleAudience[]).map((key) => {
                const count = SAMPLE_SPECS.filter((spec) => spec.audience.includes(key)).length;
                const isActive = active === key;
                return (
                  <Link
                    key={key}
                    href={AUDIENCES[key].href}
                    aria-current={isActive ? "page" : undefined}
                    className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                      isActive
                        ? "bg-ink text-plaster-50"
                        : "border border-ink/15 bg-white text-ink/70 hover:border-tile-400 hover:text-tile-700"
                    }`}
                  >
                    {AUDIENCES[key].label} ({faNumber(count)})
                  </Link>
                );
              })}
            </div>
          </div>

          {/* خلاصهٔ آماری دیتا ماک‌آپ */}
          <aside className="card p-6" aria-label="خلاصهٔ داده‌های نمونه">
            <p className="text-xs font-extrabold text-tile-800">خلاصهٔ دادهٔ نمونه</p>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
              <div>
                <dt className="text-[11px] font-bold text-ink/50">مجموع متراژ بررسی‌شده</dt>
                <dd className="mt-1 text-lg font-black tnum">{faNumber(totalArea)} م²</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold text-ink/50">میانگین متراژ</dt>
                <dd className="mt-1 text-lg font-black tnum">{faDecimal(avgArea)} م²</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold text-ink/50">جمع مسیرهای پیشنهادی</dt>
                <dd className="mt-1 text-lg font-black tnum">{faToman(totalRecommended)}</dd>
                <dd className="text-[10px] text-ink/45">تومان با خدمات</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold text-ink/50">میانگین حداکثر زمان تأمین</dt>
                <dd className="mt-1 text-lg font-black tnum">{faNumber(avgLead)} روز</dd>
              </div>
            </dl>
            <div className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-xs text-ink/65">
              <p>
                توزیع تیر پیشنهادی:{" "}
                {(["ECONOMIC", "STANDARD", "PREMIUM"] as const)
                  .map((tier) => `${TIER_LABEL[tier]} ${faNumber(tierCounts[tier] ?? 0)}`)
                  .join(" · ")}
              </p>
              <p>{faNumber(alternativeCount)} جایگزین ارزان‌تر هم‌دسته در برگه‌ها ثبت شده است.</p>
              <p className="text-[11px] text-ink/45">
                کاتالوگ و نام تأمین‌کنندگان نمونه است؛ اعداد جنبهٔ نمایشی دارند.
              </p>
            </div>
          </aside>
        </header>

        {active && (
          <p className="mt-8 rounded-2xl border border-tile-200 bg-tile-50 px-4 py-3 text-sm leading-7 text-tile-900">
            <strong className="font-extrabold">{AUDIENCES[active].label}:</strong>{" "}
            {AUDIENCES[active].blurb}
          </p>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ spec, sample }) => {
            const badge = layoutText[sample.layoutStatus] ?? layoutText.unknown;
            const index = SAMPLE_SPECS.findIndex((entry) => entry.slug === spec.slug);
            return (
              <Link
                key={spec.slug}
                href={`/samples/${spec.slug}`}
                className="card group flex flex-col p-0 transition hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="flex items-center justify-between gap-2 border-b border-ink/10 px-5 py-3">
                  <span className="text-[11px] font-extrabold text-clay-600">
                    نمونهٔ {faNumber(index + 1)}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11px] font-bold text-ink/45">
                    {spec.city} · {faNumber(spec.areaSqm)} متر مربع · سبک {spec.style}
                  </p>
                  <h2 className="mt-1 text-lg font-black group-hover:text-tile-700">
                    {spec.title}
                  </h2>
                  <p className="mt-2 flex-1 text-xs leading-7 text-ink/60">{spec.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {spec.audience.map((key) => (
                      <span key={key} className="badge">{AUDIENCES[key].short}</span>
                    ))}
                    <span className="badge bg-tile-50 text-tile-800">
                      {faNumber(sample.decisions.length)} تصمیم
                    </span>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-ink/10 pt-4 text-xs">
                    <div>
                      <p className="text-[11px] font-bold text-ink/45">تیر پیشنهادی</p>
                      <p className="mt-0.5 font-extrabold text-tile-800">
                        {TIER_LABEL[sample.recommendedTier]}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-ink/45">جمع با خدمات</p>
                      <p className="mt-0.5 font-extrabold tnum">
                        {faTomanWithUnit(sample.breakdown.totalToman)}
                      </p>
                    </div>
                  </div>
                  <span className="mt-4 text-xs font-extrabold text-tile-700">
                    دیدن برگهٔ تصمیم ←
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {visible.length === 0 && (
          <p className="mt-10 rounded-3xl border border-dashed border-ink/20 bg-white px-6 py-10 text-center text-sm text-ink/60">
            برای این گروه هنوز نمونه‌ای ثبت نشده است.
          </p>
        )}

        <section className="card mt-12 flex flex-wrap items-center justify-between gap-5 p-6">
          <div>
            <h2 className="text-xl font-black">نمونه‌هایتان را دیدید؟ حالا فضای خودتان را بسازید.</h2>
            <p className="mt-1 text-sm leading-7 text-ink/60">
              از هر برگهٔ تصمیم می‌شود فرم ساخت طراحی مشابه را با همان متراژ، سبک و بودجه پیش‌پر کرد.
            </p>
          </div>
          <Link href="/#new" className="btn-primary">ساخت طراحی</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
