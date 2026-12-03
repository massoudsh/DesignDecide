import { notFound } from "next/navigation";
import { loadDesign } from "@/lib/design-view";
import { DesignWorkspace } from "@/components/design-workspace";

export const dynamic = "force-dynamic";

export default async function SharedDesignPage({ params }: { params: { token: string } }) {
  const design = await loadDesign({ shareToken: params.token });
  if (!design) notFound();

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-10 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <p className="mb-4 rounded-xl bg-white px-4 py-3 text-xs font-bold text-slate-500 shadow-sm">
          این یک نمای اشتراکی فقط‌خواندنی است؛ تغییرات از طرف صاحب طراحی اعمال می‌شود.
        </p>
        <DesignWorkspace initialDesign={design} readOnly />
      </div>
    </main>
  );
}
