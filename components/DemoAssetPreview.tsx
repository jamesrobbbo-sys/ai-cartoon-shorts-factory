const palettes = [
  "from-sky-300 via-cyan-100 to-emerald-200",
  "from-rose-200 via-amber-100 to-sky-200",
  "from-violet-300 via-fuchsia-100 to-yellow-100",
  "from-lime-200 via-emerald-100 to-cyan-200",
  "from-yellow-200 via-orange-100 to-pink-200"
];

export function DemoAssetPreview({
  label,
  path,
  kind = "thumbnail",
  className = ""
}: {
  label: string;
  path?: string;
  kind?: "thumbnail" | "character" | "background" | "scene";
  className?: string;
}) {
  const palette = palettes[Math.abs(hash(label)) % palettes.length];
  const badge = kind === "thumbnail" ? "9:16 thumbnail" : kind;

  return (
    <div className={`relative grid overflow-hidden rounded-panel border border-slate-200 bg-gradient-to-br ${palette} ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.75),transparent_30%),radial-gradient(circle_at_70%_75%,rgba(255,255,255,0.55),transparent_28%)]" />
      <div className="relative flex h-full min-h-44 flex-col justify-between p-4">
        <span className="w-fit rounded-full bg-white/80 px-3 py-1 text-xs font-black uppercase text-slate-700">{badge}</span>
        <div>
          <p className="text-2xl font-black leading-tight text-ink">{label}</p>
          <p className="mt-2 break-all rounded-panel bg-white/70 px-3 py-2 text-xs font-bold text-slate-600">{path || "Add real image file later"}</p>
        </div>
      </div>
    </div>
  );
}

function hash(value: string) {
  return value.split("").reduce((total, char) => total + char.charCodeAt(0), 0);
}
