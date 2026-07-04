import { DemoAssetPreview } from "./DemoAssetPreview";

export function AssetCard({ name, type, note }: { name: string; type: string; note?: string }) {
  return (
    <article className="rounded-panel border border-slate-200 bg-white p-4 shadow-soft">
      <DemoAssetPreview label={name} kind={type.toLowerCase().includes("background") ? "background" : type.toLowerCase().includes("character") ? "character" : "thumbnail"} className="mb-4 aspect-[4/3]" />
      <p className="text-xs font-black uppercase text-ocean">{type}</p>
      <h2 className="mt-1 text-lg font-black text-ink">{name}</h2>
      <p className="mt-2 text-sm text-slate-600">{note || "Asset metadata placeholder for Phase 2."}</p>
      <button className="mt-4 rounded-panel bg-slate-100 px-3 py-2 text-sm font-black text-slate-700" type="button">
        Reuse
      </button>
    </article>
  );
}
