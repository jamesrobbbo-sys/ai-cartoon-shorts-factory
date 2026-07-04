import Link from "next/link";
import type { Project } from "@/lib/types";
import { SafetyBadge, StatusBadge } from "./StatusBadge";

export function ReviewPanel({ project }: { project: Project }) {
  return (
    <section className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-ink">{project.title}</h2>
          <p className="mt-1 text-sm text-slate-600">Version {project.version}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={project.status} />
          <SafetyBadge status={project.safetyStatus} />
        </div>
      </div>
      <Link href={`/projects/${project.id}`} className="mt-4 inline-flex rounded-panel bg-ocean px-4 py-3 text-sm font-black text-white">
        Open Full Review
      </Link>
    </section>
  );
}
