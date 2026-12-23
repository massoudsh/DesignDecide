import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { faNumber, faToman, faTomanWithUnit } from "@/lib/format";
import {
  AUDIENCES,
  SAMPLE_SPECS,
  TIER_LABEL,
  buildSample,
  getSampleSpec,
  sampleFormHref,
  type SampleAudience,
} from "@/lib/samples";

export function generateStaticParams() {
  return SAMPLE_SPECS.map((spec) => ({ slug: spec.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const spec = getSampleSpec(params.slug);
  if (!spec) return { title: "نمونه پیدا نشد — طرح‌یار" };
  return {
    title: `${spec.title} — برگهٔ تصمیم طرح‌یار`,
    description: spec.summary,
  };
}

const toneDot: Record<string, string> = {
  good: "bg-tile-500",
  warn: "bg-clay-500",
  neutral: "bg-ink/30",
};

const toneBadge: Record<string, string> = {
  good: "bg-tile-50 text-tile-800",
  warn: "bg-clay-50 text-clay-700",
  neutral: "bg-plaster-200 text-ink/60",
};

export default async function SampleDetailPage({ params }: { params: { slug: string } }) {
  const spec = getSampleSpec(params.slug);
  if (!spec) notFound();

  const sample = await buildSample(spec);
  const procurementGroups = sample.procurementGroups;
  const related = SAMPLE_SPECS.filter(
    (entry) =>
      entry.slug !== spec.slug && entry.audience.some((key) => spec.audience.includes(key))
  ).slice(0, 3);
  const summaryCards: Array<{ label: string; value: string; hint?: string }> = [
    { label: "متراژ", value: `${faNumber(spec.areaSqm)} متر مربع` },
    { label: "ابعاد اتاق", value: `${faNumber(spec.widthM)} × ${faNumber(spec.lengthM)} متر` },
    { label: "سبک", value: spec.style },
    {
      label: "سقف بودجه",
      value: spec.budgetMaxToman ? faTomanWithUnit(spec.budgetMaxToman) : "تعیین نشده",
    },
    {
      label: "جمع مسیر پیشنهادی",
      value: faTomanWithUnit(sample.breakdown.totalToman),
      hint: `${TIER_LABEL[sample.recommendedTier]} · شامل حمل، نصب و ذخیرهٔ احتیاطی`,
    },
  ];

  return (
    <div className="min-h-screen bg-plaster-50 text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-10">
        <nav aria-label="مسیر" className="text-xs font-bold text-ink/45">
          <Link href="/" className="hover:text-tile-700">خانه</Link>
          <span className="mx-2">/</span>
          <Link href="/samples" className="hover:text-tile-700">نمونه‌های تصمیم</Link>
          <span className="mx-2">/</span>
          <span className="text-ink/70">{spec.title}</span>
        </nav>

        <header className="mt-4 flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">برگهٔ تصمیم · {spec.city}</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">{spec.title}</h1>
            <p className="mt-3 text-sm leading-8 text-ink/65 sm:text-base">{spec.summary}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {spec.audience.map((key) => (
                <Link
                  key={key}
                  href={AUDIENCES[key].href}
                  className="badge transition hover:border-tile-400 hover:text-tile-700"
                >
                  {AUDIENCES[key].label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={sampleFormHref(spec)} className="btn-primary">
              ساخت طراحی مشابه
            </Link>
            <Link href="/samples" className="btn-ghost">
              همهٔ نمونه‌ها
            </Link>
          </div>
        </header>

        <dl className="card mt-8 grid gap-4 p-5 sm:grid-cols-3 lg:grid-cols-5">
          {summaryCards.map((card) => (
            <div key={card.label} className="rounded-2xl bg-plaster-50 px-4 py-3">
              <dt className="text-[11px] font-bold text-ink/50">{card.label}</dt>
              <dd className="mt-1 text-sm font-black leading-7">{card.value}</dd>
              {card.hint && <dd className="text-[11px] leading-5 text-ink/45">{card.hint}</dd>}
            </div>
          ))}
        </dl>

        {/* نقشه و تصمیم‌ها */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="card p-6" aria-labelledby="plan-title">
            <div className="flex items-center justify-between gap-3">
              <h2 id="plan-title" className="text-lg font-black">نقشهٔ شماتیک مسیر پیشنهادی</h2>
              <span className="badge bg-tile-50 text-tile-800">
                {TIER_LABEL[sample.recommendedTier]}
              </span>
            </div>
            <div
              className="mt-4 rounded-3xl border border-ink/10 bg-plaster-100 p-3 [&>svg]:h-auto [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: sample.planSvg }}
            />
            <p className="mt-3 text-xs leading-6 text-ink/50">
              نقشه بر اساس ابعاد واقعی اتاق و ردپای کالاهای کاتالوگ نمونه؛ برای بررسی تناسب
              است، نه رندر فوتورئال نهایی.
            </p>
            <p
              className={`mt-2 rounded-2xl px-3 py-2 text-xs font-bold ${toneBadge[
                sample.layoutStatus === "fits"
                  ? "good"
                  : sample.layoutStatus === "unknown"
                    ? "neutral"
                    : "warn"
              ]}`}
            >
              {sample.layoutMessage}
            </p>
          </section>

          <section className="card p-6" aria-labelledby="decisions-title">
            <h2 id="decisions-title" className="text-lg font-black">
              {faNumber(sample.decisions.length)} تصمیمی که موتور گرفت
            </h2>
            <p className="mt-1 text-xs leading-6 text-ink/50">
              هر تصمیم از خروجی همان مسیر پیشنهادی استخراج شده است.
            </p>
            <ol className="mt-5 space-y-4">
              {sample.decisions.map((decision, index) => (
                <li key={decision.title} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-plaster-100 text-[11px] font-black text-ink/60 tnum">
                    {faNumber(index + 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
                      {decision.title}
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${toneDot[decision.tone]}`}
                        aria-hidden
                      />
                    </p>
                    <p className="mt-1 text-xs leading-7 text-ink/65">{decision.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* مقایسهٔ سه مسیر */}
        <section className="card mt-8 p-6" aria-labelledby="tiers-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="tiers-title" className="text-lg font-black">مقایسهٔ سه مسیر بودجه</h2>
              <p className="mt-1 text-xs leading-6 text-ink/50">
                جمع هر تیر شامل کالا، حمل، نصب و ذخیرهٔ احتیاطی است.
              </p>
            </div>
            <p className="rounded-full bg-tile-50 px-4 py-1.5 text-xs font-extrabold text-tile-800">
              پیشنهاد: {TIER_LABEL[sample.recommendedTier]} — {sample.recommendationText}
            </p>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {sample.tiers.map((tier) => {
              const isRecommended = tier.tier === sample.recommendedTier;
              return (
                <div
                  key={tier.tier}
                  className={`rounded-3xl border p-5 ${
                    isRecommended
                      ? "border-tile-400 bg-tile-50/60 shadow-card"
                      : "border-ink/10 bg-plaster-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-extrabold">{tier.label}</p>
                    {isRecommended && (
                      <span className="rounded-full bg-tile-700 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        پیشنهاد طرح‌یار
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-2xl font-black tnum">{faToman(tier.totalToman)}</p>
                  <p className="text-[11px] text-ink/50">تومان با خدمات</p>
                  <dl className="mt-3 space-y-1 border-t border-ink/10 pt-3 text-xs text-ink/60">
                    <div className="flex justify-between">
                      <dt>کالا</dt>
                      <dd className="tnum">{faToman(tier.goodsToman)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>وضعیت بودجه</dt>
                      <dd className="font-bold">
                        {tier.withinBudget === undefined
                          ? "بدون سقف"
                          : tier.withinBudget
                            ? "در سقف"
                            : "بالاتر از سقف"}
                      </dd>
                    </div>
                  </dl>
                </div>
              );
            })}
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <caption className="sr-only">مقایسهٔ قیمت دسته‌ها در سه تیر بودجه</caption>
              <thead>
                <tr className="border-b border-ink/15 text-xs text-ink/55">
                  <th scope="col" className="py-2 text-right font-bold">دسته</th>
                  {sample.tiers.map((tier) => (
                    <th key={tier.tier} scope="col" className="py-2 text-left font-bold">
                      {tier.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sample.comparison.rows.map((row) => (
                  <tr key={row.category} className="border-b border-ink/10">
                    <th scope="row" className="py-2.5 text-right font-medium">{row.category}</th>
                    {sample.tiers.map((tier) => (
                      <td key={tier.tier} className="py-2.5 text-left tnum">
                        {row.pricesToman[tier.tier]
                          ? faToman(row.pricesToman[tier.tier]!)
                          : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="font-black">
                  <th scope="row" className="py-3 text-right">جمع با خدمات</th>
                  {sample.tiers.map((tier) => (
                    <td key={tier.tier} className="py-3 text-left tnum">
                      {faToman(sample.comparison.totalsToman[tier.tier] ?? 0)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* هزینه، اقلام و جایگزین */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <section className="card p-6" aria-labelledby="cost-title">
            <h2 id="cost-title" className="text-lg font-black">
              تفکیک هزینهٔ مسیر {TIER_LABEL[sample.recommendedTier]}
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-ink/60">
                <dt>کالا</dt>
                <dd className="tnum">{faToman(sample.breakdown.goodsToman)}</dd>
              </div>
              <div className="flex justify-between text-ink/60">
                <dt>حمل</dt>
                <dd className="tnum">{faToman(sample.breakdown.deliveryToman)}</dd>
              </div>
              <div className="flex justify-between text-ink/60">
                <dt>نصب</dt>
                <dd className="tnum">{faToman(sample.breakdown.installationToman)}</dd>
              </div>
              <div className="flex justify-between text-ink/60">
                <dt>ذخیرهٔ احتیاطی</dt>
                <dd className="tnum">{faToman(sample.breakdown.contingencyToman)}</dd>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-black">
                <dt>جمع با خدمات</dt>
                <dd className="tnum">{faToman(sample.breakdown.totalToman)}</dd>
              </div>
            </dl>
            <p
              className={`mt-4 rounded-2xl px-4 py-3 text-xs font-bold leading-6 ${
                sample.fit.status === "within"
                  ? "bg-tile-50 text-tile-800"
                  : sample.fit.status === "over"
                    ? "bg-clay-50 text-clay-700"
                    : "bg-plaster-200 text-ink/60"
              }`}
            >
              {sample.fit.status === "within"
                ? `${faTomanWithUnit(sample.fit.remainingToman ?? 0)} از سقف بودجه باقی می‌ماند.`
                : sample.fit.status === "over"
                  ? `${faTomanWithUnit(sample.fit.overByToman ?? 0)} بیش از سقف بودجه است.`
                  : "سقف بودجه‌ای تعیین نشده است."}
            </p>
            <p className="mt-3 text-[11px] leading-6 text-ink/45">
              نرخ‌های حمل ۴٪، نصب ۸٪ و ذخیرهٔ احتیاطی ۵٪ روی جمع کالا؛ ارقام نمونهٔ نمایشی‌اند.
            </p>
          </section>

          <section className="card p-6" aria-labelledby="items-title">
            <h2 id="items-title" className="text-lg font-black">اقلام پیشنهادی و جایگزین</h2>
            <ul className="mt-4 divide-y divide-ink/10">
              {sample.items.map((item) => (
                <li key={`${item.category}-${item.name}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-sm font-bold">{item.name}</p>
                    <p className="text-[11px] text-ink/50">
                      {item.category}
                      {item.preserved
                        ? " · حفظ‌شده (بدون هزینهٔ خرید)"
                        : item.vendor
                          ? ` · ${item.vendor}`
                          : ""}
                      {!item.preserved && item.leadTimeDays
                        ? ` · ${faNumber(item.leadTimeDays)} روز تأمین`
                        : ""}
                    </p>
                  </div>
                  <p className="text-sm font-extrabold tnum">
                    {item.preserved ? "—" : `${faToman(item.priceToman)} تومان`}
                  </p>
                </li>
              ))}
            </ul>

            {sample.alternatives.length > 0 && (
              <div className="mt-5 rounded-3xl border border-tile-200 bg-tile-50/60 p-4">
                <p className="text-xs font-extrabold text-tile-900">
                  کاهش هزینه بدون تغییر سبک
                </p>
                <ul className="mt-2 space-y-2 text-xs leading-7 text-tile-900/80">
                  {sample.alternatives.map((alternative) => (
                    <li key={`${alternative.from}-${alternative.to}`}>
                      «{alternative.from}» ← «{alternative.to}»:{" "}
                      <strong className="font-extrabold tnum">
                        {faToman(Math.abs(alternative.deltaToman))} تومان ارزان‌تر
                      </strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {spec.mustKeep.length > 0 && (
              <p className="mt-4 text-xs leading-7 text-ink/55">
                موارد حفظ‌شده در این بریف: {spec.mustKeep.join("، ")}
              </p>
            )}
          </section>
        </div>

        {/* تغییر با جمله و تأمین */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="card p-6" aria-labelledby="refine-title">
            <h2 id="refine-title" className="text-lg font-black">تغییر با یک جملهٔ فارسی</h2>
            <p className="mt-1 text-xs leading-6 text-ink/50">
              همان دستوری که در میز کار قابل اعمال است؛ نسخهٔ قبلی پیش از تغییر ذخیره می‌شود.
            </p>
            <div className="mt-4 rounded-2xl bg-ink px-4 py-3 text-sm font-bold text-plaster-50">
              «{spec.instruction}»
            </div>
            <div className="mt-4 rounded-2xl border border-ink/10 bg-plaster-50 px-4 py-3 text-sm leading-8 text-ink/70">
              {sample.refinement.changes.length > 0 ? (
                <ul className="space-y-1">
                  {sample.refinement.changes.map((change) => (
                    <li key={change}>• {change}</li>
                  ))}
                </ul>
              ) : (
                <p>{sample.refinement.unhandled.join(" ") || "تغییری لازم نبود."}</p>
              )}
            </div>
          </section>

          <section className="card p-6" aria-labelledby="procurement-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="procurement-title" className="text-lg font-black">فهرست تأمین</h2>
              <span className="badge bg-saffron-50 text-saffron-500">
                {faNumber(sample.procurement.lineCount)} قلم کالا
              </span>
            </div>
            <p className="mt-1 text-xs leading-6 text-ink/50">
              گروه‌بندی‌شده بر اساس تأمین‌کننده؛ قابل خروجی CSV و چاپ در میز کار.
              {sample.procurement.maxLeadTimeDays
                ? ` حداکثر زمان تحویل: ${faNumber(sample.procurement.maxLeadTimeDays)} روز.`
                : ""}
            </p>
            <ul className="mt-4 space-y-3">
              {procurementGroups.map((group) => (
                <li key={group.vendor} className="rounded-2xl border border-ink/10 bg-plaster-50 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold">{group.vendor}</p>
                    <p className="text-xs font-bold text-tile-800 tnum">
                      {faTomanWithUnit(group.subtotalToman)}
                    </p>
                  </div>
                  <ul className="mt-2 space-y-1 text-[11px] leading-6 text-ink/60">
                    {group.lines.map((line) => (
                      <li key={`${line.category}-${line.productName}`}>
                        {line.productName} · {faNumber(line.quantity)} عدد
                        {line.leadTimeDays ? ` · ${faNumber(line.leadTimeDays)} روز` : ""}
                        {line.stockCity ? ` · ${line.stockCity}` : ""}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            {sample.procurement.vendorCount === 0 && (
              <p className="mt-4 text-sm text-ink/55">برای این مسیر فقط اقلام حفظ‌شده ثبت شده است.</p>
            )}
          </section>
        </div>

        {/* نمونه‌های مرتبط */}
        {related.length > 0 && (
          <section className="mt-12" aria-labelledby="related-title">
            <h2 id="related-title" className="text-2xl font-black">نمونه‌های مرتبط</h2>
            <p className="mt-1 text-sm leading-7 text-ink/60">
              نمونه‌هایی که با دست‌کم یکی از مخاطبان این برگه مشترک‌اند.
            </p>
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {related.map((entry) => (
                <Link
                  key={entry.slug}
                  href={`/samples/${entry.slug}`}
                  className="card-flat group p-5 transition hover:-translate-y-1 hover:border-tile-300"
                >
                  <p className="text-[11px] font-bold text-ink/45">
                    {entry.city} · {faNumber(entry.areaSqm)} متر مربع · {entry.style}
                  </p>
                  <h3 className="mt-1 font-black group-hover:text-tile-700">{entry.title}</h3>
                  <p className="mt-2 text-xs leading-7 text-ink/60">{entry.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {entry.audience.map((key: SampleAudience) => (
                      <span key={key} className="badge">{AUDIENCES[key].short}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="card mt-12 flex flex-wrap items-center justify-between gap-5 bg-ink p-7 text-plaster-50">
          <div className="max-w-xl">
            <h2 className="text-xl font-black">همین تصمیم را برای فضای خودتان بسازید</h2>
            <p className="mt-2 text-sm leading-7 text-plaster-200/75">
              فرم ساخت طراحی با متراژ، ابعاد، سبک، بودجه و موارد حفظ‌شدنی این نمونه پیش‌پر می‌شود.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={sampleFormHref(spec)}
              className="inline-flex items-center justify-center rounded-full bg-plaster-50 px-6 py-3.5 text-sm font-extrabold text-ink transition hover:bg-white"
            >
              ساخت طراحی مشابه
            </Link>
            <Link
              href="/samples"
              className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3.5 text-sm font-extrabold text-plaster-50 transition hover:bg-white/10"
            >
              نمونه‌های دیگر
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
