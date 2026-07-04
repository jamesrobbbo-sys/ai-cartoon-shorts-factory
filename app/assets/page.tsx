import { DemoAssetPreview } from "@/components/DemoAssetPreview";
import { getAssets } from "@/lib/database";

export default async function AssetsPage() {
  const assets = await getAssets();

  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <p className="text-sm font-black uppercase text-ocean">Asset Library</p>
      <h1 className="mt-1 text-3xl font-black tracking-normal text-ink">Reusable production assets</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Starter metadata for characters and backgrounds is loaded now. Replace placeholder paths with owned, licensed, or approved fictional cartoon art when ready.
      </p>
      <section className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {assets.map((asset) => (
          <article key={asset.id} className="rounded-panel border border-slate-200 bg-white p-4 shadow-soft">
            <DemoAssetPreview
              label={asset.previewLabel}
              path={asset.path}
              kind={asset.type === "Background" ? "background" : asset.type === "Character PNG" ? "character" : "thumbnail"}
              className="mb-4 aspect-[4/3]"
            />
            <p className="text-xs font-black uppercase text-ocean">{asset.type}</p>
            <h2 className="mt-1 text-lg font-black text-ink">{asset.previewLabel}</h2>
            <p className="mt-2 text-sm text-slate-600">{asset.usageRightsNotes}</p>
            <p className="mt-3 text-xs font-bold text-slate-500">{asset.tags.join(", ")}</p>
            <button className="mt-4 rounded-panel bg-slate-100 px-3 py-2 text-sm font-black text-slate-700" type="button">
              Reuse
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
