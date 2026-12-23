import { notFound } from "next/navigation";
import { DesignWorkspace } from "@/components/design-workspace";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { loadDesign } from "@/lib/design-view";

export const dynamic = "force-dynamic";

export default async function DesignPage({ params }: { params: { spaceId: string } }) {
  const design = await loadDesign({ id: params.spaceId });
  if (!design) notFound();

  return (
    <div className="min-h-screen bg-plaster-50 text-ink">
      <SiteHeader />
      <main className="px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <DesignWorkspace initialDesign={design} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
