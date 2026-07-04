import { notFound } from "next/navigation";
import { getProject } from "@/lib/database";
import { ProjectWorkspace } from "./ProjectWorkspace";

export default async function ProjectPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const project = await getProject(projectId);
  if (!project) notFound();
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <ProjectWorkspace initialProject={project} />
    </main>
  );
}
