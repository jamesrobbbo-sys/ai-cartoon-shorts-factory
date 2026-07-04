import type { Project } from "./types";

export type QualityResult = {
  passed: boolean;
  score: number;
  problems: string[];
  suggestedFixes: string[];
};

export function runQualityCheck(project: Project): QualityResult {
  const problems: string[] = [];
  const suggestedFixes: string[] = [];

  if (!project.script) {
    problems.push("Script has not been generated.");
    suggestedFixes.push("Generate the script before review.");
  }

  if (!project.scenePrompts.length) {
    problems.push("Scene prompts are missing.");
    suggestedFixes.push("Generate 9:16 scene prompts for each scene.");
  }

  if (!project.captions?.aiDisclosure) {
    problems.push("AI disclosure is missing.");
    suggestedFixes.push("Generate captions and disclosure text.");
  }

  if (project.script && project.script.hooks.length < 3) {
    problems.push("Multiple hook options are missing.");
    suggestedFixes.push("Add Hook A, Hook B, and Hook C.");
  }

  const score = Math.max(0, 100 - problems.length * 14);
  return {
    passed: score >= 75,
    score,
    problems,
    suggestedFixes
  };
}
