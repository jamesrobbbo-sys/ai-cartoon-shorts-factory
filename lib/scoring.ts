import type { Idea } from "./types";

export function scoreIdea(seed: number): Pick<Idea, "viralPotential" | "originalityScore" | "animationDifficulty"> {
  const viralPotential = 7 + (seed % 4);
  const originalityScore = 8 + (seed % 3);
  const animationDifficulty = seed % 5 === 0 ? "Hard" : seed % 2 === 0 ? "Easy" : "Medium";
  return { viralPotential, originalityScore, animationDifficulty };
}
