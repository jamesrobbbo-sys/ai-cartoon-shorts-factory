import Link from "next/link";
import { DemoAssetPreview } from "./DemoAssetPreview";
import { SafetyBadge, StatusBadge } from "./StatusBadge";
import type { Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
      <DemoAssetPreview
        label={project.title}
        path={project.thumbnailPath}
        kind="thumbnail"
        className="mb-4 aspect-[16/9] min-h-0"
      />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-ink">{project.title}</h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            {project.niche} • {project.targetPlatform}
          </p>
          {project.shortDescription ? <p className="mt-3 text-sm leading-6 text-slate-600">{project.shortDescription}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={project.status} />
          <SafetyBadge status={project.safetyStatus} />
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="font-bold text-slate-500">Version</dt>
          <dd className="font-black text-ink">v{project.version}</dd>
        </div>
        <div>
          <dt className="font-bold text-slate-500">Last updated</dt>
          <dd className="font-black text-ink">{new Date(project.updatedAt).toLocaleString()}</dd>
        </div>
      </dl>
      <div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-3">
        <Link className="rounded-panel bg-ocean px-3 py-2 text-center text-sm font-black text-white" href={`/projects/${project.id}`}>
          Open
        </Link>
        <Link className="rounded-panel bg-slate-100 px-3 py-2 text-center text-sm font-black text-slate-700" href={`/review?project=${project.id}`}>
          Review
        </Link>
        <Link className="rounded-panel bg-slate-100 px-3 py-2 text-center text-sm font-black text-slate-700" href={`/projects/${project.id}#revise`}>
          Revise
        </Link>
        <Link className="rounded-panel bg-slate-100 px-3 py-2 text-center text-sm font-black text-slate-700" href={`/review?project=${project.id}`}>
          Approve
        </Link>
        <Link className="rounded-panel bg-slate-100 px-3 py-2 text-center text-sm font-black text-slate-700" href={`/projects/${project.id}#archive`}>
          Archive
        </Link>
      </div>
      {project.captions ? (
        <div className="mt-4 rounded-panel bg-slate-50 p-3">
          <p className="line-clamp-2 text-sm font-bold text-slate-700">{project.captions.tiktokCaption}</p>
          <p className="mt-2 text-xs font-black text-ocean">{Object.values(project.captions.hashtags).flat().slice(0, 5).join(" ")}</p>
        </div>
      ) : null}
    </article>
  );
}
