import Link from "next/link";
import { ProjectCard } from "@/components/ProjectCard";
import { getProjects } from "@/lib/database";

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase text-ocean">Projects</p>
          <h1 className="mt-1 text-3xl font-black tracking-normal text-ink">All content projects</h1>
        </div>
        <Link href="/projects/new" className="rounded-panel bg-ocean px-4 py-3 text-sm font-black text-white">
          New Project
        </Link>
      </div>
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
      </section>
    </main>
  );
}
