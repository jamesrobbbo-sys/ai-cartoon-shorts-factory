import type { Character } from "@/lib/types";

export function CharacterCard({ character }: { character: Character }) {
  return (
    <article className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-ink">{character.name}</h2>
          <p className="text-sm font-bold capitalize text-ocean">{character.speciesType}</p>
        </div>
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-black text-green-800">Approved</span>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{character.appearanceDescription}</p>
      <dl className="mt-4 grid gap-3 text-sm">
        <div>
          <dt className="font-black text-slate-500">Personality</dt>
          <dd className="text-slate-700">{character.personality}</dd>
        </div>
        <div>
          <dt className="font-black text-slate-500">Catchphrase</dt>
          <dd className="text-slate-700">{character.catchphrase}</dd>
        </div>
        <div>
          <dt className="font-black text-slate-500">Consistency Lock</dt>
          <dd className="text-slate-700">{character.consistencyNotes}</dd>
        </div>
      </dl>
    </article>
  );
}
