import { notFound } from "next/navigation";
import { loadDesign } from "@/lib/design-view";
import { DesignWorkspace } from "@/components/design-workspace";

export const dynamic = "force-dynamic";

export default async function DesignPage({ params }: { params: { spaceId: string } }) {
  const design = await loadDesign({ id: params.spaceId });
  if (!design) notFound();

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-10 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <DesignWorkspace initialDesign={design} />
      </div>
    </main>
  );
}
