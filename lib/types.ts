export type ProjectStatus =
  | "Idea"
  | "Researching"
  | "Script Ready"
  | "Prompts Ready"
  | "Assets Needed"
  | "Assets Generated"
  | "Video Rendered"
  | "Needs Review"
  | "Rejected"
  | "Revising"
  | "Approved"
  | "Posting"
  | "Posted"
  | "Failed";

export type Platform = "TikTok" | "YouTube Shorts" | "Instagram Reels" | "All";
export type DurationPreset = "30 sec" | "60 sec" | "90 sec" | "Custom";
export type ContentType =
  | "song"
  | "funny skit"
  | "learning video"
  | "story"
  | "vehicle cartoon"
  | "animal cartoon"
  | "classroom-style cartoon"
  | "mystery"
  | "challenge";

export type SafetyStatus = "Not Checked" | "Blocked" | "Passed";

export type SafetyChecklist = Record<string, boolean>;

export type Idea = {
  id: string;
  title: string;
  description: string;
  hook: string;
  mainCharacter: string;
  setting: string;
  targetPlatform: Platform;
  targetDuration: string;
  whyItCouldPerformWell: string;
  safetyNotes: string;
  animationDifficulty: "Easy" | "Medium" | "Hard";
  viralPotential: number;
  originalityScore: number;
  approved?: boolean;
};

export type ScriptScene = {
  timestamp: string;
  title: string;
  dialogue: string;
  action: string;
  camera: string;
  sound: string;
};

export type ScriptPackage = {
  hooks: string[];
  script: string;
  scenes: ScriptScene[];
  captionTiming: string;
  loopableEnding: string;
};

export type ScenePrompt = {
  sceneTitle: string;
  duration: string;
  imagePrompt: string;
  animationPrompt: string;
  negativePrompt: string;
  cameraMovement: string;
  characterMovement: string;
  styleConsistencyNotes: string;
  aspectRatio: "9:16";
  resolutionTarget: "1080x1920";
};

export type CaptionPackage = {
  tiktokCaption: string;
  instagramCaption: string;
  youtubeTitle: string;
  youtubeDescription: string;
  hashtags: {
    broad: string[];
    niche: string[];
    trend: string[];
    character: string[];
    platformSpecific: string[];
  };
  aiDisclosure: string;
  pinnedComment: string;
  callToAction: string;
};

export type VersionRecord = {
  version: number;
  changesMade: string;
  feedback: string;
  status: ProjectStatus;
  createdAt: string;
  files: string[];
};

export type Project = {
  id: string;
  title: string;
  shortDescription?: string;
  topic: string;
  niche: string;
  targetAudience: string;
  targetPlatform: Platform;
  targetDuration: string;
  durationPreset: DurationPreset;
  contentType: ContentType;
  characterSelection: string;
  setting: string;
  tone: string;
  notes: string;
  status: ProjectStatus;
  version: number;
  safetyStatus: SafetyStatus;
  safetyChecklist: SafetyChecklist;
  originalityChecklist: SafetyChecklist;
  qualityChecklist: SafetyChecklist;
  idea?: Idea;
  ideas: Idea[];
  script?: ScriptPackage;
  scenePrompts: ScenePrompt[];
  captions?: CaptionPackage;
  finalVideoPath?: string;
  thumbnailPath?: string;
  placeholderImagePaths?: {
    character?: string;
    background?: string;
    thumbnail?: string;
    scene?: string;
  };
  imagePrompts?: {
    character?: string;
    background?: string;
    thumbnail?: string;
  };
  feedback: string[];
  versionHistory: VersionRecord[];
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  approvedVersion?: number;
};

export type Character = {
  id: string;
  name: string;
  speciesType: "animal" | "toy" | "robot" | "vehicle" | "cartoon person" | "object character";
  appearanceDescription: string;
  colourPaletteDescription: string;
  personality: string;
  voiceStyle: string;
  catchphrase: string;
  typicalEmotions: string;
  strengths: string;
  weaknesses: string;
  roleInStories: string;
  animationNotes: string;
  safetyNotes: string;
  imagePrompt: string;
  voicePrompt: string;
  referenceImagePath: string;
  approvedVoiceStyle: string;
  approvedCatchphrases: string[];
  consistencyNotes: string;
};

export type LogEntry = {
  id: string;
  timestamp: string;
  action: string;
  projectId?: string;
  version?: number;
  statusBefore?: ProjectStatus;
  statusAfter?: ProjectStatus;
  errorDetails?: string;
};

export type Asset = {
  id: string;
  fileName: string;
  type:
    | "Background"
    | "Character PNG"
    | "Character reference"
    | "Music"
    | "Sound effect"
    | "Voice"
    | "Generated clip"
    | "Final video"
    | "Caption file"
    | "Thumbnail"
    | "Project file";
  path: string;
  tags: string[];
  relatedCharacter?: string;
  relatedProject?: string;
  usageRightsNotes: string;
  createdDate: string;
  lastUsedDate?: string;
  previewLabel: string;
};

export type Settings = {
  killSwitchActive: boolean;
  autoPostEnabled: boolean;
  defaultPlatform: Platform;
  defaultDuration: string;
  defaultContentStyle: string;
  defaultAiDisclosure: string;
  safetyStrictness: "Standard" | "Strict" | "Maximum";
  reviewRequired: true;
  postingLimitPerDay: number;
  brandVoice: string;
  characterConsistencyStrength: "Medium" | "High" | "Locked";
};

export type Database = {
  projects: Project[];
  characters: Character[];
  assets: Asset[];
  logs: LogEntry[];
  settings: Settings;
};

export type ProjectInput = {
  topic: string;
  niche: string;
  targetAudience: string;
  targetPlatform: Platform;
  durationPreset: DurationPreset;
  customDuration?: string;
  contentType: ContentType;
  characterSelection: string;
  setting: string;
  tone: string;
  notes: string;
};
