import Link from "next/link";
import { getProjects } from "@/lib/database";

export default async function IdeasPage() {
  const projects = await getProjects();
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <p className="text-sm font-black uppercase text-ocean">Idea Generator</p>
      <h1 className="mt-1 text-3xl font-black tracking-normal text-ink">Original fictional cartoon ideas</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Generate 10 ideas inside any project. Ideas include a hook, main character, setting, safety notes, animation difficulty, viral potential, and originality score.
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {projects.map((project) => (
          <article key={project.id} className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
            <h2 className="text-xl font-black text-ink">{project.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{project.ideas.length} generated ideas • {project.characterSelection}</p>
            <Link href={`/projects/${project.id}`} className="mt-4 inline-flex rounded-panel bg-ocean px-4 py-3 text-sm font-black text-white">
              Open Generator
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
