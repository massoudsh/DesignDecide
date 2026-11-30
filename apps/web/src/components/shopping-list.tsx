"use client";

import { useMemo, useState } from "react";
import type { BudgetTier, DesignScenario } from "@/lib/types";
import { buildProcurementCsv, buildProcurementList } from "@/lib/pricing";

const tierLabels: Record<BudgetTier, string> = {
  ECONOMIC: "اقتصادی",
  STANDARD: "استاندارد",
  PREMIUM: "پریمیوم",
};

const toman = (value: number) => value.toLocaleString("fa-IR");

interface ShoppingListProps {
  scenarios: DesignScenario[];
  recommendedTier: BudgetTier;
}

export function ShoppingList({ scenarios, recommendedTier }: ShoppingListProps) {
  const [tier, setTier] = useState<BudgetTier>(recommendedTier);
  const scenario =
    scenarios.find((entry) => entry.tier === tier) ?? scenarios[0];

  const groups = useMemo(
    () => (scenario ? buildProcurementList(scenario) : []),
    [scenario]
  );
  const grandTotal = groups.reduce((sum, group) => sum + group.subtotalToman, 0);

  function downloadCsv() {
    if (!scenario) return;
    const csv = buildProcurementCsv(groups);
    const blob = new Blob([`﻿${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tarhyar-shopping-${scenario.tier.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  if (!scenario) return null;

  return (
    <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-xl font-black">فهرست خرید قابل تأمین</h3>
          <p className="mt-1 text-sm text-slate-500">
            گروه‌بندی‌شده بر اساس تأمین‌کننده، همراه با زمان تأمین.
          </p>
        </div>
        <div className="no-print flex gap-2">
          <button
            type="button"
            onClick={downloadCsv}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
          >
            دانلود CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-700"
          >
            چاپ
          </button>
        </div>
      </div>

      <div className="no-print mb-5 flex flex-wrap gap-2" role="group" aria-label="انتخاب مسیر">
        {scenarios.map((entry) => (
          <button
            key={entry.tier}
            type="button"
            onClick={() => setTier(entry.tier)}
            aria-pressed={entry.tier === tier}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              entry.tier === tier
                ? "bg-teal-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {tierLabels[entry.tier]}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {groups.map((group) => (
          <section key={group.vendor}>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-sm font-black">{group.vendor}</h4>
              <span className="text-xs font-bold text-slate-500">
                {toman(group.subtotalToman)} تومان
              </span>
            </div>
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100">
              {group.lines.map((line) => (
                <li
                  key={`${line.vendor}-${line.category}-${line.productName}`}
                  className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-700">{line.productName}</p>
                    <p className="text-xs text-slate-400">
                      {line.category} · {line.quantity} عدد
                      {line.leadTimeDays ? ` · ${toman(line.leadTimeDays)} روز` : ""}
                      {line.availability === "order" ? " · سفارشی" : ""}
                    </p>
                  </div>
                  <strong className="tabular-nums">{toman(line.lineTotalToman)}</strong>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-5 flex items-end justify-between border-t border-slate-200 pt-3">
        <span className="text-xs text-slate-400">جمع کالا</span>
        <strong className="text-lg">
          {toman(grandTotal)} <small className="text-xs font-normal text-slate-400">تومان</small>
        </strong>
      </div>
      <p className="mt-2 text-xs text-slate-400">
        حمل، نصب و ذخیرهٔ احتیاطی در فهرست خرید نیست و در برآورد مسیر محاسبه شده است.
      </p>
    </div>
  );
}
