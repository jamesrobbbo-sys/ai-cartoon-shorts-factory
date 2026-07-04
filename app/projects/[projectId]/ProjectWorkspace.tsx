"use client";

import { useMemo, useState, useTransition } from "react";
import { SafetyChecklist } from "@/components/SafetyChecklist";
import { SafetyBadge, StatusBadge } from "@/components/StatusBadge";
import type { Project, SafetyChecklist as SafetyChecklistType } from "@/lib/types";

export function ProjectWorkspace({ initialProject }: { initialProject: Project }) {
  const [project, setProject] = useState(initialProject);
  const [feedback, setFeedback] = useState("");
  const [postMessage, setPostMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const safetyComplete = useMemo(() => Object.values(project.safetyChecklist).every(Boolean), [project.safetyChecklist]);

  function runGenerate(action: string, ideaId?: string) {
    startTransition(async () => {
      const response = await fetch(`/api/projects/${project.id}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ideaId })
      });
      setProject(await response.json());
    });
  }

  function savePatch(patch: Partial<Project>) {
    startTransition(async () => {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch)
      });
      setProject(await response.json());
    });
  }

  function review(decision: "approve" | "revise") {
    startTransition(async () => {
      const response = await fetch(`/api/projects/${project.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, feedback })
      });
      const next = await response.json();
      if (!response.ok) {
        setPostMessage(next.error);
        return;
      }
      setProject(next);
      setFeedback("");
      setPostMessage(decision === "approve" ? "Approved. Export/review workflow is complete for this exact version." : "Revision saved as a new version.");
    });
  }

  function updateSafety(next: SafetyChecklistType) {
    setProject((current) => ({ ...current, safetyChecklist: next }));
    savePatch({ safetyChecklist: next });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="grid gap-5">
        <div className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-black uppercase text-ocean">Project Workspace</p>
              <h1 className="mt-1 text-3xl font-black tracking-normal text-ink">{project.title}</h1>
              <p className="mt-2 text-slate-600">
                {project.contentType} • {project.targetPlatform} • {project.targetDuration}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={project.status} />
              <SafetyBadge status={project.safetyStatus} />
            </div>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <ActionButton label="Generate Ideas" onClick={() => runGenerate("ideas")} pending={isPending} />
            <ActionButton label="Generate Script" onClick={() => runGenerate("script")} pending={isPending} />
            <ActionButton label="Generate Prompts" onClick={() => runGenerate("prompts")} pending={isPending} />
            <ActionButton label="Captions + Hashtags" onClick={() => runGenerate("captions")} pending={isPending} />
          </div>
        </div>

        <Panel title="Idea Generator">
          {project.ideas.length ? (
            <div className="grid gap-3">
              {project.ideas.map((idea) => (
                <article key={idea.id} className="rounded-panel border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-black text-ink">{idea.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">{idea.description}</p>
                    </div>
                    <button className="rounded-panel bg-ocean px-3 py-2 text-sm font-black text-white" onClick={() => runGenerate("approveIdea", idea.id)} type="button">
                      {idea.approved ? "Approved" : "Approve Idea"}
                    </button>
                  </div>
                  <div className="mt-3 grid gap-2 text-sm text-slate-700 md:grid-cols-4">
                    <p>Hook: {idea.hook}</p>
                    <p>Viral: {idea.viralPotential}/10</p>
                    <p>Originality: {idea.originalityScore}/10</p>
                    <p>Difficulty: {idea.animationDifficulty}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-slate-600">Generate 10 safe original cartoon ideas for this project.</p>
          )}
        </Panel>

        <Panel title="Script Generator">
          {project.script ? (
            <div className="grid gap-4">
              <div className="rounded-panel bg-slate-50 p-4">
                <h3 className="font-black text-ink">Hook Options</h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">
                  {project.script.hooks.map((hook) => (
                    <li key={hook}>{hook}</li>
                  ))}
                </ul>
              </div>
              <pre className="whitespace-pre-wrap rounded-panel bg-slate-900 p-4 text-sm text-white">{project.script.script}</pre>
            </div>
          ) : (
            <p className="text-slate-600">Generate a 60-90 second script with hook, setup, main action, payoff, and loopable ending.</p>
          )}
        </Panel>

        <Panel title="Scene Prompt Generator">
          {project.scenePrompts.length ? (
            <div className="grid gap-3">
              {project.scenePrompts.map((prompt) => (
                <article key={prompt.sceneTitle} className="rounded-panel border border-slate-200 bg-slate-50 p-4">
                  <h3 className="font-black text-ink">{prompt.sceneTitle}</h3>
                  <p className="mt-2 text-sm text-slate-700">{prompt.imagePrompt}</p>
                  <p className="mt-2 text-xs font-bold text-red-700">Negative: {prompt.negativePrompt}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-slate-600">Generate image and animation prompts with 9:16 resolution and required negative prompts.</p>
          )}
        </Panel>
      </section>

      <aside className="grid gap-5">
        <Panel title="Caption + Hashtag Package">
          {project.captions ? (
            <div className="grid gap-3 text-sm text-slate-700">
              <p><strong>TikTok:</strong> {project.captions.tiktokCaption}</p>
              <p><strong>YouTube title:</strong> {project.captions.youtubeTitle}</p>
              <p><strong>Disclosure:</strong> {project.captions.aiDisclosure}</p>
              <p><strong>Hashtags:</strong> {Object.values(project.captions.hashtags).flat().join(" ")}</p>
            </div>
          ) : (
            <p className="text-slate-600">Generate platform captions, hashtags, pinned comment, CTA, and AI disclosure.</p>
          )}
        </Panel>

        <Panel title="Manual Final Video">
          <label className="grid gap-2 text-sm font-bold text-slate-600">
            Final video file path
            <input
              value={project.finalVideoPath || ""}
              onChange={(event) => setProject({ ...project, finalVideoPath: event.target.value })}
              onBlur={() => savePatch({ finalVideoPath: project.finalVideoPath })}
              placeholder="/path/to/final-video.mp4"
              className="rounded-panel border border-slate-200 px-3 py-3 text-ink"
            />
          </label>
          <label className="mt-3 grid gap-2 text-sm font-bold text-slate-600">
            Thumbnail path
            <input
              value={project.thumbnailPath || ""}
              onChange={(event) => setProject({ ...project, thumbnailPath: event.target.value })}
              onBlur={() => savePatch({ thumbnailPath: project.thumbnailPath })}
              placeholder="/path/to/thumbnail.png"
              className="rounded-panel border border-slate-200 px-3 py-3 text-ink"
            />
          </label>
        </Panel>

        <Panel title="Mandatory Safety Checklist">
          <SafetyChecklist value={project.safetyChecklist} onChange={updateSafety} />
          <p className={`mt-3 text-sm font-black ${safetyComplete ? "text-green-700" : "text-red-700"}`}>
            {safetyComplete ? "Approval unlocked." : "Approval blocked until every item passes."}
          </p>
        </Panel>

        <Panel title="Review Decision">
          <textarea
            id="revise"
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            rows={4}
            placeholder="Feedback for revisions"
            className="w-full rounded-panel border border-slate-200 px-3 py-3 text-sm text-ink"
          />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="rounded-panel bg-green-700 px-3 py-3 text-sm font-black text-white disabled:opacity-40" disabled={!safetyComplete || isPending} onClick={() => review("approve")} type="button">
              YES Approve
            </button>
            <button className="rounded-panel bg-red-600 px-3 py-3 text-sm font-black text-white" disabled={isPending} onClick={() => review("revise")} type="button">
              NO Revise
            </button>
          </div>
          {postMessage ? <p className="mt-3 rounded-panel bg-amber-50 p-3 text-sm font-bold text-amber-900">{postMessage}</p> : null}
        </Panel>

        <Panel title="Version History">
          <div className="grid gap-2">
            {project.versionHistory.map((version) => (
              <div key={`${version.version}-${version.createdAt}`} className="rounded-panel bg-slate-50 p-3 text-sm text-slate-700">
                <p className="font-black">v{version.version} • {version.status}</p>
                <p>{version.changesMade}</p>
                {version.feedback ? <p>Feedback: {version.feedback}</p> : null}
              </div>
            ))}
          </div>
        </Panel>
      </aside>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
      <h2 className="mb-4 text-lg font-black text-ink">{title}</h2>
      {children}
    </section>
  );
}

function ActionButton({ label, onClick, pending }: { label: string; onClick: () => void; pending: boolean }) {
  return (
    <button className="rounded-panel bg-ocean px-3 py-3 text-sm font-black text-white disabled:opacity-50" disabled={pending} onClick={onClick} type="button">
      {label}
    </button>
  );
}
