import { NextResponse } from "next/server";
import { getProject, updateProject } from "@/lib/database";
import { checklistStatus } from "@/lib/safety";
import type { Project } from "@/lib/types";

export async function GET(_: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const project = await getProject(projectId);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  return NextResponse.json(project);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const current = await getProject(projectId);
  if (!current) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  const patch = (await request.json()) as Partial<Project>;
  const next = {
    ...current,
    ...patch,
    safetyStatus: patch.safetyChecklist ? checklistStatus(patch.safetyChecklist) : current.safetyStatus
  };
  const updated = await updateProject(next, "Project updated", current.status);
  return NextResponse.json(updated);
}
