import type {
  BudgetTier,
  CatalogProduct,
  DesignScenario,
} from "@/lib/types";
import { findAlternatives } from "@/lib/catalog/alternatives";
import {
  calculateCostBreakdown,
  evaluateBudgetFit,
} from "@/lib/pricing";

const tierLabels: Record<BudgetTier, string> = {
  ECONOMIC: "اقتصادی",
  STANDARD: "استاندارد",
  PREMIUM: "پریمیوم",
};

const toman = (value: number) => value.toLocaleString("fa-IR");

const deltaLabel = (delta: number) => {
  if (delta === 0) return "هم‌قیمت";
  return delta > 0 ? `${toman(delta)}+ تومان` : `${toman(Math.abs(delta))}− تومان`;
};

interface ScenarioCardProps {
  scenario: DesignScenario;
  catalog: CatalogProduct[];
  budgetMaxToman?: number;
  isRecommended: boolean;
  index: number;
}

export function ScenarioCard({
  scenario,
  catalog,
  budgetMaxToman,
  isRecommended,
  index,
}: ScenarioCardProps) {
  const breakdown = calculateCostBreakdown(scenario.items);
  const fit = evaluateBudgetFit(breakdown.totalToman, budgetMaxToman);

  return (
    <article
      className={`flex flex-col rounded-[1.75rem] border bg-white p-6 shadow-lg shadow-slate-200/50 ${
        isRecommended ? "border-teal-300 ring-2 ring-teal-100" : "border-slate-100"
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-bold text-slate-400">مسیر {index + 1}</span>
          <h3 className="mt-1 text-xl font-black">{tierLabels[scenario.tier]}</h3>
        </div>
        <div className="flex flex-col items-end gap-2">
          {isRecommended && (
            <span className="rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white">
              پیشنهاد طرح‌یار
            </span>
          )}
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
            {scenario.items.length} آیتم
          </span>
        </div>
      </div>

      <p className="mb-5 text-sm leading-7 text-slate-500">{scenario.description}</p>

      <div className="space-y-3 border-y border-slate-100 py-4">
        {scenario.items.map((item) => {
          const alternatives = item.product
            ? findAlternatives(item.product, catalog)
            : [];

          return (
            <div key={`${item.category}-${item.label}`} className="text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500">{item.category}</span>
                <strong className="text-left">{item.product?.name ?? item.label}</strong>
              </div>
              {item.product && (
                <p className="mt-1 text-xs text-slate-400">
                  {item.product.vendor ?? "تأمین‌کننده نامشخص"}
                  {item.product.leadTimeDays
                    ? ` · ${toman(item.product.leadTimeDays)} روز تأمین`
                    : ""}
                  {item.product.availability === "order" ? " · سفارشی" : ""}
                </p>
              )}
              {alternatives.length > 0 && (
                <details className="mt-1">
                  <summary className="cursor-pointer text-xs font-bold text-teal-700">
                    جایگزین‌های هم‌دسته
                  </summary>
                  <ul className="mt-2 space-y-1 rounded-xl bg-slate-50 p-3 text-xs">
                    {alternatives.map((alternative) => (
                      <li
                        key={alternative.product.id}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="text-slate-600">{alternative.product.name}</span>
                        <span
                          className={
                            alternative.priceDeltaToman <= 0
                              ? "font-bold text-teal-700"
                              : "font-bold text-amber-700"
                          }
                        >
                          {deltaLabel(alternative.priceDeltaToman)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          );
        })}
      </div>

      <dl className="mt-4 space-y-1.5 text-sm">
        <div className="flex justify-between text-slate-500">
          <dt>کالا</dt>
          <dd>{toman(breakdown.goodsToman)}</dd>
        </div>
        <div className="flex justify-between text-slate-500">
          <dt>حمل و تحویل</dt>
          <dd>{toman(breakdown.deliveryToman)}</dd>
        </div>
        <div className="flex justify-between text-slate-500">
          <dt>نصب و اجرا</dt>
          <dd>{toman(breakdown.installationToman)}</dd>
        </div>
        <div className="flex justify-between text-slate-500">
          <dt>ذخیرهٔ احتیاطی</dt>
          <dd>{toman(breakdown.contingencyToman)}</dd>
        </div>
        <div className="flex items-end justify-between border-t border-slate-100 pt-2">
          <dt className="text-xs text-slate-400">جمع با خدمات</dt>
          <dd className="text-xl font-black">
            {toman(breakdown.totalToman)}{" "}
            <small className="text-xs font-normal text-slate-400">تومان</small>
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        {fit.status === "within" && (
          <p className="rounded-xl bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800">
            {toman(fit.remainingToman ?? 0)} تومان از سقف بودجه باقی می‌ماند.
          </p>
        )}
        {fit.status === "over" && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
            {toman(fit.overByToman ?? 0)} تومان بیش از سقف بودجه؛ جایگزین‌های ارزان‌تر را ببینید.
          </p>
        )}
        {fit.status === "unknown" && (
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
            برای سنجش با بودجه، سقف بودجه را در فرم وارد کنید.
          </p>
        )}
      </div>
    </article>
  );
}
