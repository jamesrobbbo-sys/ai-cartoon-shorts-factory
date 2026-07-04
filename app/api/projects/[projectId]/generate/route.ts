import { NextResponse } from "next/server";
import { getProject, updateProject } from "@/lib/database";
import { generateCaptions, generateIdeas, generateScenePrompts, generateScript } from "@/services/aiService";
import type { Idea } from "@/lib/types";

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const project = await getProject(projectId);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const { action, ideaId } = (await request.json()) as { action: string; ideaId?: string };
  const before = project.status;
  let next = { ...project };

  if (action === "ideas") {
    next.ideas = generateIdeas(project, 10);
    next.status = "Idea";
  }

  if (action === "approveIdea") {
    const selected = project.ideas.find((idea) => idea.id === ideaId) as Idea | undefined;
    if (!selected) return NextResponse.json({ error: "Idea not found" }, { status: 404 });
    next.idea = { ...selected, approved: true };
    next.ideas = project.ideas.map((idea) => ({ ...idea, approved: idea.id === ideaId }));
    next.status = "Script Ready";
  }

  if (action === "script") {
    next.script = generateScript(project);
    next.status = "Script Ready";
  }

  if (action === "prompts") {
    const withScript = project.script ? project : { ...project, script: generateScript(project) };
    next.script = withScript.script;
    next.scenePrompts = generateScenePrompts(withScript);
    next.status = "Prompts Ready";
  }

  if (action === "captions") {
    next.captions = generateCaptions(project);
    next.status = "Needs Review";
  }

  next.versionHistory = [
    ...project.versionHistory,
    {
      version: next.version,
      changesMade: `Generated ${action}`,
      feedback: "",
      status: next.status,
      createdAt: new Date().toISOString(),
      files: []
    }
  ];

  const updated = await updateProject(next, `Generated ${action}`, before);
  return NextResponse.json(updated);
}
