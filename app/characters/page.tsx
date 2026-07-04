import { CharacterCard } from "@/components/CharacterCard";
import { getCharacters } from "@/lib/database";

export default async function CharactersPage() {
  const characters = await getCharacters();
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <p className="text-sm font-black uppercase text-ocean">Character Library</p>
      <h1 className="mt-1 text-3xl font-black tracking-normal text-ink">Recurring cartoon characters</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Store character prompts, approved voice styles, catchphrases, reference paths, and consistency notes so each video stays familiar and safe.
      </p>
      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        {characters.map((character) => (
          <CharacterCard key={character.id} character={character} />
        ))}
      </section>
    </main>
  );
}
