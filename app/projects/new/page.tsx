import { redirect } from "next/navigation";
import { createProject, getCharacters } from "@/lib/database";
import type { ContentType, DurationPreset, Platform } from "@/lib/types";

const platforms: Platform[] = ["TikTok", "YouTube Shorts", "Instagram Reels", "All"];
const durations: DurationPreset[] = ["30 sec", "60 sec", "90 sec", "Custom"];
const contentTypes: ContentType[] = [
  "song",
  "funny skit",
  "learning video",
  "story",
  "vehicle cartoon",
  "animal cartoon",
  "classroom-style cartoon",
  "mystery",
  "challenge"
];

export default async function NewProjectPage() {
  const characters = await getCharacters();

  async function submitProject(formData: FormData) {
    "use server";
    const project = await createProject({
      topic: String(formData.get("topic") || ""),
      niche: String(formData.get("niche") || ""),
      targetAudience: String(formData.get("targetAudience") || ""),
      targetPlatform: String(formData.get("targetPlatform") || "All") as Platform,
      durationPreset: String(formData.get("durationPreset") || "60 sec") as DurationPreset,
      customDuration: String(formData.get("customDuration") || ""),
      contentType: String(formData.get("contentType") || "song") as ContentType,
      characterSelection: String(formData.get("characterSelection") || ""),
      setting: String(formData.get("setting") || ""),
      tone: String(formData.get("tone") || ""),
      notes: String(formData.get("notes") || "")
    });
    redirect(`/projects/${project.id}`);
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <p className="text-sm font-black uppercase text-ocean">Project Creation</p>
      <h1 className="mt-1 text-3xl font-black tracking-normal text-ink">Start a new cartoon short</h1>
      <form action={submitProject} className="mt-6 grid gap-4 rounded-panel border border-slate-200 bg-white p-5 shadow-soft md:grid-cols-2">
        <Field label="Video topic" name="topic" required />
        <Field label="Niche" name="niche" required placeholder="Vehicle songs, animal learning, toy stories" />
        <Field label="Target audience" name="targetAudience" required placeholder="General audience, parents watching with kids" />
        <Select label="Target platform" name="targetPlatform" options={platforms} />
        <Select label="Target duration" name="durationPreset" options={durations} />
        <Field label="Custom duration" name="customDuration" placeholder="45 sec" />
        <Select label="Content type" name="contentType" options={contentTypes} />
        <label className="grid gap-2 text-sm font-bold text-slate-600">
          Character selection
          <select name="characterSelection" className="rounded-panel border border-slate-200 px-3 py-3 text-ink">
            {characters.map((character) => (
              <option key={character.id} value={character.name}>
                {character.name}
              </option>
            ))}
          </select>
        </label>
        <Field label="Setting" name="setting" placeholder="Bright toy garage, candy-colour forest" />
        <Field label="Tone" name="tone" placeholder="Playful, musical, gentle" />
        <label className="grid gap-2 text-sm font-bold text-slate-600 md:col-span-2">
          Notes
          <textarea name="notes" rows={5} className="rounded-panel border border-slate-200 px-3 py-3 text-ink" />
        </label>
        <div className="rounded-panel bg-amber-50 p-4 text-sm font-bold text-amber-900 md:col-span-2">
          Safety rule: all characters must remain clearly fictional, cartoon, toy-like, and non-realistic.
        </div>
        <button className="rounded-panel bg-ocean px-4 py-3 text-sm font-black text-white md:col-span-2" type="submit">
          Create Project
        </button>
      </form>
    </main>
  );
}

function Field({ label, name, required, placeholder }: { label: string; name: string; required?: boolean; placeholder?: string }) {
  return (
    <label className="grid gap-2 text-sm font-bold text-slate-600">
      {label}
      <input required={required} name={name} placeholder={placeholder} className="rounded-panel border border-slate-200 px-3 py-3 text-ink" />
    </label>
  );
}

function Select({ label, name, options }: { label: string; name: string; options: string[] }) {
  return (
    <label className="grid gap-2 text-sm font-bold text-slate-600">
      {label}
      <select name={name} className="rounded-panel border border-slate-200 px-3 py-3 text-ink">
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
