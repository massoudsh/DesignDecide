"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  BudgetTier,
  CatalogProduct,
  DesignView,
  ScenarioView,
} from "@/lib/types";
import { calculateCostBreakdown, compareScenarios, evaluateBudgetFit, goodsTotalToman } from "@/lib/pricing";
import { evaluateLayoutFit } from "@/lib/layout";
import { ShoppingList } from "@/components/shopping-list";
import { findAlternatives } from "@/lib/catalog/alternatives";

const tierLabels: Record<BudgetTier, string> = {
  ECONOMIC: "اقتصادی",
  STANDARD: "استاندارد",
  PREMIUM: "پریمیوم",
};

const toman = (value: number) => value.toLocaleString("fa-IR");

function scenarioAsDesign(scenario: ScenarioView) {
  return {
    tier: scenario.tier,
    title: scenario.title,
    description: scenario.description,
    estimatedCostToman: scenario.estimatedCostToman,
    items: scenario.items.map((item) => ({
      category: item.category,
      label: item.label,
      quantity: item.quantity,
      preserved: item.preserved,
      product: {
        id: item.productId ?? item.id,
        name: item.label,
        category: item.category,
        tier: scenario.tier,
        priceToman: item.unitPriceToman,
        widthCm: item.widthCm ?? undefined,
        depthCm: item.depthCm ?? undefined,
      },
    })),
  };
}

interface DesignWorkspaceProps {
  initialDesign: DesignView;
  readOnly?: boolean;
}

export function DesignWorkspace({ initialDesign, readOnly = false }: DesignWorkspaceProps) {
  const [design, setDesign] = useState(initialDesign);
  const [selectedTier, setSelectedTier] = useState<BudgetTier>(
    design.scenarios[1]?.tier ?? design.scenarios[0]?.tier ?? "STANDARD"
  );
  const [instruction, setInstruction] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [quoteVendor, setQuoteVendor] = useState("");
  const [quoteContact, setQuoteContact] = useState("");
  const [quoteNote, setQuoteNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);

  const selected =
    design.scenarios.find((scenario) => scenario.tier === selectedTier) ??
    design.scenarios[0];

  const comparison = useMemo(
    () =>
      design.scenarios.length
        ? compareScenarios(design.scenarios.map(scenarioAsDesign), design.budgetMaxToman ?? undefined)
        : null,
    [design]
  );

  const breakdown = selected
    ? calculateCostBreakdown(scenarioAsDesign(selected).items)
    : null;
  const fit = breakdown
    ? evaluateBudgetFit(breakdown.totalToman, design.budgetMaxToman ?? undefined)
    : null;
  const layout = selected
    ? evaluateLayoutFit(
        scenarioAsDesign(selected).items,
        { widthM: design.widthM, lengthM: design.lengthM },
        design.areaSqm
      )
    : null;

  const approvedCount = selected?.items.filter((item) => item.approved).length ?? 0;

  useEffect(() => {
    let active = true;
    fetch("/api/catalog")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (active && data?.products) setCatalog(data.products as CatalogProduct[]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function refresh() {
    const response = await fetch(`/api/designs/${design.spaceId}`, { cache: "no-store" });
    if (response.ok) setDesign((await response.json()).design as DesignView);
  }

  async function refine(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !instruction.trim()) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/api/designs/${design.spaceId}/refine`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenarioId: selected.id, instruction }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error("refine_failed");
      if (data.updated) {
        setMessage(data.changes.join(" "));
        setInstruction("");
        await refresh();
      } else {
        setMessage(data.unhandled?.join(" ") ?? "تغییری اعمال نشد.");
      }
    } catch {
      setError("اعمال تغییر انجام نشد. دوباره تلاش کنید.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleApproval(itemId: string, approved: boolean) {
    setBusy(true);
    try {
      const response = await fetch(`/api/designs/${design.spaceId}/items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved }),
      });
      if (response.ok) await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function requestQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/designs/${design.spaceId}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendor: quoteVendor, contact: quoteContact, note: quoteNote || undefined }),
      });
      if (!response.ok) throw new Error("quote_failed");
      setQuoteVendor("");
      setQuoteContact("");
      setQuoteNote("");
      setMessage("درخواست استعلام ثبت شد.");
      await refresh();
    } catch {
      setError("ثبت درخواست استعلام انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  async function copyShareLink() {
    const url = `${window.location.origin}/s/${design.shareToken}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(`لینک را دستی کپی کنید: ${url}`);
    }
  }

  if (!selected || !breakdown || !comparison) {
    return <p className="text-sm text-slate-500">برای این طراحی سناریویی ثبت نشده است.</p>;
  }

  return (
    <div className="space-y-8">
      <header className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-teal-600">{design.roomType} · {design.title}</p>
            <h1 className="mt-1 text-2xl font-black">نمای تصمیم طراحی</h1>
            <p className="mt-1 text-sm text-slate-500">
              سبک: {design.styleTags.join("، ") || "—"}
              {design.areaSqm ? ` · ${toman(Math.round(design.areaSqm))} متر مربع` : ""}
              {design.widthM && design.lengthM ? ` · ${design.widthM}×${design.lengthM} متر` : ""}
            </p>
          </div>
          {!readOnly && (
            <button
              type="button"
              onClick={copyShareLink}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
            >
              {copied ? "لینک کپی شد" : "کپی لینک اشتراک"}
            </button>
          )}
        </div>
        {design.warnings.length > 0 && (
          <ul className="mt-4 space-y-1 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
            {design.warnings.map((warning) => <li key={warning}>• {warning}</li>)}
          </ul>
        )}
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب مسیر">
        {design.scenarios.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => setSelectedTier(scenario.tier)}
            aria-pressed={scenario.tier === selectedTier}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              scenario.tier === selectedTier
                ? "bg-teal-600 text-white"
                : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tierLabels[scenario.tier]}
            {scenario.tier === comparison.recommendedTier ? " ★" : ""}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50">
          <h2 className="text-lg font-black">پیش‌نمایش نقشه</h2>
          {/* رندر یک SVG درون‌خطی (data URI) است؛ بهینه‌سازی next/image کاربرد ندارد. */}
          {selected.renders[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={selected.renders[0].url}
              alt={`نقشهٔ شماتیک ${tierLabels[selected.tier]}`}
              className="mt-4 w-full rounded-xl border border-slate-100"
            />
          ) : (
            <p className="mt-4 text-sm text-slate-500">پیش‌نمایشی ثبت نشده است.</p>
          )}
          <p className="mt-2 text-xs text-slate-400">
            نقشهٔ شماتیک بر اساس ابعاد اتاق و ردپای کالاها؛ جایگزین رندر فوتورئال نیست.
          </p>
          {layout && (
            <p
              className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold ${
                layout.status === "overflow"
                  ? "bg-rose-50 text-rose-700"
                  : layout.status === "tight"
                    ? "bg-amber-50 text-amber-800"
                    : "bg-teal-50 text-teal-800"
              }`}
            >
              {layout.message}
            </p>
          )}
        </section>

        <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50">
          <h2 className="text-lg font-black">هزینهٔ {tierLabels[selected.tier]}</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-500"><dt>کالا</dt><dd>{toman(breakdown.goodsToman)}</dd></div>
            <div className="flex justify-between text-slate-500"><dt>حمل</dt><dd>{toman(breakdown.deliveryToman)}</dd></div>
            <div className="flex justify-between text-slate-500"><dt>نصب</dt><dd>{toman(breakdown.installationToman)}</dd></div>
            <div className="flex justify-between text-slate-500"><dt>ذخیرهٔ احتیاطی</dt><dd>{toman(breakdown.contingencyToman)}</dd></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-black">
              <dt>جمع با خدمات</dt><dd>{toman(breakdown.totalToman)}</dd>
            </div>
          </dl>
          {fit?.status === "within" && (
            <p className="mt-3 rounded-xl bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800">
              {toman(fit.remainingToman ?? 0)} تومان از بودجه باقی است.
            </p>
          )}
          {fit?.status === "over" && (
            <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {toman(fit.overByToman ?? 0)} تومان بیش از بودجه.
            </p>
          )}
          <p className="mt-3 text-xs text-slate-400">
            {approvedCount} از {selected.items.length} آیتم تأیید شده · {selected.versionCount} نسخه
          </p>
        </section>
      </div>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50">
        <h2 className="text-lg font-black">اقلام و تأیید</h2>
        <ul className="mt-4 divide-y divide-slate-100">
          {selected.items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-bold">{item.label}</p>
                <p className="text-xs text-slate-400">
                  {item.category} · {item.quantity} عدد
                  {item.preserved ? " · حفظ‌شده" : ` · ${toman(item.unitPriceToman)} تومان`}
                </p>
                {!item.preserved && catalog.length > 0 && (() => {
                  const product = catalog.find((entry) => entry.id === item.productId);
                  const alternatives = product ? findAlternatives(product, catalog, 2) : [];
                  if (alternatives.length === 0) return null;
                  return (
                    <p className="mt-1 text-xs text-teal-700">
                      جایگزین: {alternatives.map((alt) =>
                        `${alt.product.name} (${alt.priceDeltaToman > 0 ? "+" : "−"}${toman(Math.abs(alt.priceDeltaToman))})`
                      ).join("، ")}
                    </p>
                  );
                })()}
              </div>
              {!readOnly && (
                <label className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  <input
                    type="checkbox"
                    checked={item.approved}
                    disabled={busy}
                    onChange={(event) => toggleApproval(item.id, event.target.checked)}
                    className="h-4 w-4 accent-teal-600"
                  />
                  تأیید
                </label>
              )}
              {readOnly && item.approved && (
                <span className="rounded-full bg-teal-50 px-2 py-1 text-xs font-bold text-teal-700">تأییدشده</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {!readOnly && (
        <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50">
          <h2 className="text-lg font-black">تغییر با دستور</h2>
          <p className="mt-1 text-sm text-slate-500">
            مثلاً «مبل را ارزان‌تر کن»، «فرش را حذف کن»، «تعداد چراغ را ۲ کن».
          </p>
          <form onSubmit={refine} className="mt-3 flex flex-wrap gap-2">
            <input
              value={instruction}
              onChange={(event) => setInstruction(event.target.value)}
              placeholder="دستور تغییر را بنویسید"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-400 focus:ring-4 focus:ring-teal-100"
            />
            <button
              type="submit"
              disabled={busy || !instruction.trim()}
              className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-50"
            >
              اعمال
            </button>
          </form>
          {message && <p className="mt-3 text-sm font-bold text-teal-800">{message}</p>}
          {error && <p role="alert" className="mt-3 text-sm font-medium text-rose-600">{error}</p>}
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <ShoppingList
          scenarios={design.scenarios.map(scenarioAsDesign)}
          recommendedTier={comparison.recommendedTier}
        />
        <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50">
          <h2 className="text-lg font-black">استعلام از تأمین‌کننده</h2>
          {!readOnly ? (
            <form onSubmit={requestQuote} className="mt-4 space-y-3">
              <input
                value={quoteVendor}
                onChange={(event) => setQuoteVendor(event.target.value)}
                placeholder="نام تأمین‌کننده"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-400 focus:ring-4 focus:ring-teal-100"
              />
              <input
                value={quoteContact}
                onChange={(event) => setQuoteContact(event.target.value)}
                placeholder="راه تماس (تلفن یا ایمیل)"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-400 focus:ring-4 focus:ring-teal-100"
              />
              <textarea
                value={quoteNote}
                onChange={(event) => setQuoteNote(event.target.value)}
                placeholder="توضیح اختیاری"
                rows={2}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-400 focus:ring-4 focus:ring-teal-100"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-50"
              >
                ثبت درخواست استعلام
              </button>
            </form>
          ) : (
            <p className="mt-2 text-sm text-slate-500">درخواست استعلام فقط از طرف صاحب طراحی ثبت می‌شود.</p>
          )}

          <ul className="mt-5 space-y-2">
            {design.quotes.length === 0 && (
              <li className="text-xs text-slate-400">هنوز استعلامی ثبت نشده است.</li>
            )}
            {design.quotes.map((quote) => (
              <li key={quote.id} className="rounded-xl bg-slate-50 px-3 py-2 text-xs">
                <p className="font-bold text-slate-700">{quote.vendor}</p>
                <p className="text-slate-500">{quote.contact} · {quote.status}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50">
        <h2 className="text-lg font-black">مقایسهٔ سه مسیر</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th scope="col" className="py-2 text-right">دسته</th>
                {design.scenarios.map((scenario) => (
                  <th key={scenario.id} scope="col" className="py-2 text-left">
                    {tierLabels[scenario.tier]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((row) => (
                <tr key={row.category} className="border-b border-slate-100">
                  <th scope="row" className="py-2 text-right font-medium">{row.category}</th>
                  {design.scenarios.map((scenario) => (
                    <td key={scenario.id} className="py-2 text-left tabular-nums">
                      {row.pricesToman[scenario.tier] ? toman(row.pricesToman[scenario.tier]!) : "—"}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="font-black">
                <th scope="row" className="py-2 text-right">جمع با خدمات</th>
                {design.scenarios.map((scenario) => (
                  <td key={scenario.id} className="py-2 text-left tabular-nums">
                    {toman(comparison.totalsToman[scenario.tier] ?? 0)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
