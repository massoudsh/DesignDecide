import { notFound } from "next/navigation";
import { DesignWorkspace } from "@/components/design-workspace";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { loadDesign } from "@/lib/design-view";

export const dynamic = "force-dynamic";

export default async function SharedDesignPage({ params }: { params: { token: string } }) {
  const design = await loadDesign({ shareToken: params.token });
  if (!design) notFound();

  return (
    <div className="min-h-screen bg-plaster-50 text-ink">
      <SiteHeader />
      <main className="px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="card-flat mb-5 flex items-center gap-2 bg-tile-50 px-4 py-3 text-xs font-bold text-tile-900">
            <span className="h-2 w-2 rounded-full bg-tile-500" aria-hidden />
            این یک نمای اشتراکی فقط‌خواندنی است؛ تغییرات از طرف صاحب طراحی اعمال می‌شود.
          </p>
          <DesignWorkspace initialDesign={design} readOnly />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
