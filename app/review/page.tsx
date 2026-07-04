import Link from "next/link";
import { QualityScore } from "@/components/QualityScore";
import { VideoPreview } from "@/components/VideoPreview";
import { getProjects } from "@/lib/database";
import { runQualityCheck } from "@/lib/qualityControl";
import { SafetyBadge, StatusBadge } from "@/components/StatusBadge";

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ project?: string }> }) {
  const { project: selectedProjectId } = await searchParams;
  const projects = await getProjects();
  const reviewProjects = projects.filter((project) => ["Needs Review", "Rejected", "Approved", "Script Ready", "Prompts Ready"].includes(project.status));
  const selected = projects.find((project) => project.id === selectedProjectId) || reviewProjects[0] || projects[0];
  const quality = selected ? runQualityCheck(selected) : null;

  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <p className="text-sm font-black uppercase text-ocean">Human Review System</p>
      <h1 className="mt-1 text-3xl font-black tracking-normal text-ink">Review, revise, approve</h1>
      {!selected ? (
        <div className="mt-6 rounded-panel border border-slate-200 bg-white p-8 text-center shadow-soft">
          <p className="font-bold text-slate-600">No projects ready for review yet.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="grid gap-3">
            {projects.map((project) => (
              <Link key={project.id} href={`/review?project=${project.id}`} className="rounded-panel border border-slate-200 bg-white p-4 shadow-soft">
                <h2 className="font-black text-ink">{project.title}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge status={project.status} />
                  <SafetyBadge status={project.safetyStatus} />
                </div>
              </Link>
            ))}
          </aside>
          <section className="grid gap-5">
            <div className="grid gap-5 md:grid-cols-[260px_1fr]">
              <VideoPreview src={selected.finalVideoPath} />
              <div className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
                <h2 className="text-xl font-black text-ink">{selected.title}</h2>
                <p className="mt-2 text-sm text-slate-600">v{selected.version} • {selected.targetPlatform} • {selected.targetDuration}</p>
                <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">{selected.script?.script || "Script not generated yet."}</p>
                <Link href={`/projects/${selected.id}`} className="mt-5 inline-flex rounded-panel bg-ocean px-4 py-3 text-sm font-black text-white">
                  Open Review Controls
                </Link>
              </div>
            </div>
            {quality ? <QualityScore result={quality} /> : null}
            <div className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
              <h2 className="text-lg font-black text-ink">AI Disclosure</h2>
              <p className="mt-2 text-sm text-slate-700">{selected.captions?.aiDisclosure || "Missing disclosure."}</p>
              <h2 className="mt-5 text-lg font-black text-ink">Captions and Hashtags</h2>
              <p className="mt-2 text-sm text-slate-700">{selected.captions ? Object.values(selected.captions.hashtags).flat().join(" ") : "Missing captions and hashtags."}</p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
