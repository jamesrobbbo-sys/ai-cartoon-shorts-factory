import Link from "next/link";
import { MetricCard } from "@/components/MetricCard";
import { ProjectCard } from "@/components/ProjectCard";
import { readDatabase } from "@/lib/database";

export default async function DashboardPage() {
  const database = await readDatabase();
  const projects = database.projects.filter((project) => !project.archived);
  const approved = projects.filter((project) => project.status === "Approved").length;
  const needsReview = projects.filter((project) => project.status === "Needs Review").length;

  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-black uppercase text-ocean">Main Dashboard</p>
          <h1 className="mt-1 text-3xl font-black tracking-normal text-ink">Content projects</h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Generate unlimited original fictional cartoon shorts, animate them on a 9:16 canvas, export WebM videos, review, revise, and reuse your best assets.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <KillSwitchButton active={database.settings.killSwitchActive} />
          <Link href="/projects/new" className="rounded-panel bg-ocean px-4 py-3 text-sm font-black text-white">
            Start Project
          </Link>
          <Link href="/factory" className="rounded-panel bg-ink px-4 py-3 text-sm font-black text-white">
            Open Factory Studio
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-4">
        <MetricCard label="Active Projects" value={projects.length} />
        <MetricCard label="Needs Review" value={needsReview} />
        <MetricCard label="Approved" value={approved} />
        <MetricCard label="Kill Switch" value={database.settings.killSwitchActive ? "ON" : "OFF"} note="Posting disabled when ON" />
      </section>

      <section className="mt-6 rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-black uppercase text-ocean">Infinite Generator</p>
            <h2 className="mt-1 text-2xl font-black tracking-normal text-ink">Generate, animate, export, review, revise</h2>
            <p className="mt-2 max-w-3xl text-slate-600">
              The Factory Studio preserves the canvas preview and adds one-command video packages, caption tools, character generation,
              asset management, WebM export, localStorage save/load, safety checks, and revision history.
            </p>
          </div>
          <Link href="/factory" className="rounded-panel bg-ink px-4 py-3 text-center text-sm font-black text-white">
            Launch Studio
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        {projects.length ? projects.map((project) => <ProjectCard key={project.id} project={project} />) : <EmptyState />}
      </section>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="rounded-panel border border-dashed border-slate-300 bg-white p-8 text-center">
      <h2 className="text-xl font-black text-ink">No projects yet</h2>
      <p className="mt-2 text-slate-600">Create your first safe fictional cartoon short project.</p>
      <Link href="/projects/new" className="mt-5 inline-flex rounded-panel bg-ocean px-4 py-3 text-sm font-black text-white">
        Create Project
      </Link>
    </div>
  );
}

function KillSwitchButton({ active }: { active: boolean }) {
  return (
    <form
      action={async () => {
        "use server";
        const { toggleKillSwitch } = await import("@/lib/database");
        const { revalidatePath } = await import("next/cache");
        await toggleKillSwitch(!active);
        revalidatePath("/dashboard");
      }}
    >
      <button className={`rounded-panel px-4 py-3 text-sm font-black text-white ${active ? "bg-slate-700" : "bg-red-600"}`} type="submit">
        {active ? "Posting Stopped" : "STOP ALL POSTING"}
      </button>
    </form>
  );
}
