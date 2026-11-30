import type { BudgetTier, DesignScenario } from "@/lib/types";
import { compareScenarios } from "@/lib/pricing";

const tierLabels: Record<BudgetTier, string> = {
  ECONOMIC: "اقتصادی",
  STANDARD: "استاندارد",
  PREMIUM: "پریمیوم",
};

const tierOrder: BudgetTier[] = ["ECONOMIC", "STANDARD", "PREMIUM"];

const toman = (value: number) => value.toLocaleString("fa-IR");

interface ScenarioComparisonProps {
  scenarios: DesignScenario[];
  budgetMaxToman?: number;
}

export function ScenarioComparison({
  scenarios,
  budgetMaxToman,
}: ScenarioComparisonProps) {
  const comparison = compareScenarios(scenarios, budgetMaxToman);
  const presentTiers = tierOrder.filter((tier) =>
    scenarios.some((scenario) => scenario.tier === tier)
  );

  const goodsTotals = presentTiers.map((tier) =>
    comparison.rows.reduce((sum, row) => sum + (row.pricesToman[tier] ?? 0), 0)
  );

  const reason =
    comparison.recommendationReason === "within_budget"
      ? `با سقف بودجهٔ شما، مسیر ${tierLabels[comparison.recommendedTier]} بیشترین امکانات را در محدودهٔ بودجه می‌دهد.`
      : comparison.recommendationReason === "cheapest_over_budget"
        ? `هیچ مسیری کامل زیر سقف بودجه نیست؛ مسیر ${tierLabels[comparison.recommendedTier]} کمترین فاصله را دارد.`
        : `بدون سقف بودجه، مسیر ${tierLabels[comparison.recommendedTier]} تعادل قیمت و کیفیت را پیشنهاد می‌کند.`;

  return (
    <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50">
      <div className="mb-4">
        <h3 className="text-xl font-black">مقایسهٔ دقیق سه مسیر</h3>
        <p className="mt-1 text-sm text-slate-500">{reason}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <caption className="sr-only">قیمت کالای هر دسته در سه تیر بودجه</caption>
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th scope="col" className="py-2 text-right font-bold">دسته</th>
              {presentTiers.map((tier) => (
                <th
                  key={tier}
                  scope="col"
                  className={`py-2 text-left font-bold ${
                    tier === comparison.recommendedTier ? "text-teal-700" : ""
                  }`}
                >
                  {tierLabels[tier]}
                  {tier === comparison.recommendedTier && (
                    <span className="mr-1 text-xs">★</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map((row) => (
              <tr key={row.category} className="border-b border-slate-100">
                <th scope="row" className="py-2 text-right font-medium text-slate-600">
                  {row.category}
                </th>
                {presentTiers.map((tier) => (
                  <td key={tier} className="py-2 text-left tabular-nums">
                    {row.pricesToman[tier] ? toman(row.pricesToman[tier]!) : "—"}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-b border-slate-200 font-bold">
              <th scope="row" className="py-2 text-right">جمع کالا</th>
              {goodsTotals.map((total, index) => (
                <td key={presentTiers[index]} className="py-2 text-left tabular-nums">
                  {toman(total)}
                </td>
              ))}
            </tr>
            <tr className="font-black">
              <th scope="row" className="py-2 text-right">جمع با خدمات</th>
              {presentTiers.map((tier) => (
                <td
                  key={tier}
                  className={`py-2 text-left tabular-nums ${
                    tier === comparison.recommendedTier ? "text-teal-700" : ""
                  }`}
                >
                  {toman(comparison.totalsToman[tier] ?? 0)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        اعداد به تومان‌اند و شامل حمل، نصب و ذخیرهٔ احتیاطی می‌شوند.
      </p>
    </div>
  );
}
