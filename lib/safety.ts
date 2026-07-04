import type { SafetyChecklist, SafetyStatus } from "./types";

export const safetyItems = [
  "Clearly fictional cartoon characters only",
  "No realistic children",
  "No fake child influencer content",
  "No real child faces",
  "No real people",
  "No real school names",
  "No real locations",
  "No personal information",
  "No flirting, dating, or adult-directed child content",
  "No copyrighted characters",
  "No copied creator scripts/captions/videos",
  "AI-generated fictional animation disclosure included",
  "Music/sound is safe to use",
  "Captions are appropriate",
  "Thumbnail is appropriate"
];

export const originalityItems = [
  "Uses trends as inspiration only",
  "Does not copy exact scripts",
  "Does not copy exact captions",
  "Does not copy characters, creator names, or thumbnails",
  "Creates an original hook, story, and visual direction"
];

export const qualityItems = [
  "Captions are readable",
  "Captions are timed properly",
  "No spelling mistakes",
  "Hook is clear in first 3 seconds",
  "Ending loops or has a clear finish",
  "Character is visible",
  "Background fits the scene",
  "Audio is attached or intentionally skipped",
  "Video is vertical 9:16",
  "No duplicated broken scene",
  "Export completed successfully"
];

export function emptyChecklist(items: string[]): SafetyChecklist {
  return Object.fromEntries(items.map((item) => [item, false]));
}

export function checklistStatus(checklist: SafetyChecklist): SafetyStatus {
  const values = Object.values(checklist);
  if (values.length === 0 || values.every(Boolean)) return "Passed";
  return values.some(Boolean) ? "Blocked" : "Not Checked";
}

export function canApprove(safetyChecklist: SafetyChecklist): boolean {
  return Object.values(safetyChecklist).length > 0 && Object.values(safetyChecklist).every(Boolean);
}

export const requiredNegativePrompt =
  "realistic child, real person, real school, real location, creepy, scary, romantic, dating, adult themes, copyrighted character, brand logo, photorealistic face, copied character, copied creator style";
