import { NextResponse } from "next/server";
import { getProject, updateProject } from "@/lib/database";
import { canApprove, checklistStatus } from "@/lib/safety";
import { bumpVersion } from "@/lib/versioning";

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const project = await getProject(projectId);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const body = (await request.json()) as { decision: "approve" | "revise"; feedback?: string };
  const before = project.status;

  if (body.decision === "approve") {
    if (!canApprove(project.safetyChecklist)) {
      return NextResponse.json({ error: "Approval blocked until every safety checklist item passes." }, { status: 400 });
    }
    if (!project.captions?.aiDisclosure) {
      return NextResponse.json({ error: "Approval blocked until AI disclosure exists." }, { status: 400 });
    }
    const approved = {
      ...project,
      status: "Approved" as const,
      safetyStatus: checklistStatus(project.safetyChecklist),
      approvedVersion: project.version,
      versionHistory: [
        ...project.versionHistory,
        {
          version: project.version,
          changesMade: "Human approved exact version",
          feedback: "",
          status: "Approved" as const,
          createdAt: new Date().toISOString(),
          files: [project.finalVideoPath, project.thumbnailPath].filter(Boolean) as string[]
        }
      ]
    };
    return NextResponse.json(await updateProject(approved, "Approved", before));
  }

  const revised = bumpVersion({ ...project, status: "Rejected" }, "Revision requested; created a new review version", body.feedback || "Revision requested");
  return NextResponse.json(await updateProject(revised, "Rejected and revised", before));
}
