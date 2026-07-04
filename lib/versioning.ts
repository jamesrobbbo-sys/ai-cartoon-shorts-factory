import type { Project, ProjectStatus, VersionRecord } from "./types";

export function createVersion(project: Project, changesMade: string, feedback = "", status: ProjectStatus = project.status): VersionRecord {
  return {
    version: project.version,
    changesMade,
    feedback,
    status,
    createdAt: new Date().toISOString(),
    files: [project.finalVideoPath, project.thumbnailPath].filter(Boolean) as string[]
  };
}

export function bumpVersion(project: Project, changesMade: string, feedback: string): Project {
  const nextVersion = project.version + 1;
  return {
    ...project,
    version: nextVersion,
    status: "Needs Review",
    feedback: [...project.feedback, feedback],
    versionHistory: [
      ...project.versionHistory,
      {
        version: nextVersion,
        changesMade,
        feedback,
        status: "Needs Review",
        createdAt: new Date().toISOString(),
        files: [project.finalVideoPath, project.thumbnailPath].filter(Boolean) as string[]
      }
    ],
    updatedAt: new Date().toISOString()
  };
}
