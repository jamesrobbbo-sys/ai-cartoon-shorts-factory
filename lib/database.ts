import { promises as fs } from "fs";
import path from "path";
import { createLogEntry } from "./logging";
import { emptyChecklist, originalityItems, qualityItems, safetyItems } from "./safety";
import type { Asset, Character, Database, Project, ProjectInput, Settings } from "./types";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "db.json");

const defaultSettings: Settings = {
  killSwitchActive: false,
  autoPostEnabled: false,
  defaultPlatform: "All",
  defaultDuration: "60 sec",
  defaultContentStyle: "Colourful 3D toy-like cartoon, bright soft lighting, friendly and non-realistic.",
  defaultAiDisclosure: "AI-generated fictional cartoon animation. No real children, schools, or locations are shown.",
  safetyStrictness: "Strict",
  reviewRequired: true,
  postingLimitPerDay: 2,
  brandVoice: "Warm, playful, simple, and safe for general audiences.",
  characterConsistencyStrength: "High"
};

const defaultCharacters: Character[] = [];

const starterDatabase: Database = {
  projects: [],
  characters: defaultCharacters,
  assets: [],
  logs: [],
  settings: defaultSettings
};

async function ensureDatabase(): Promise<void> {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(dbPath);
  } catch {
    await fs.writeFile(dbPath, JSON.stringify(starterDatabase, null, 2));
  }
}

export async function readDatabase(): Promise<Database> {
  await ensureDatabase();
  const raw = await fs.readFile(dbPath, "utf8");
  const database = normalizeDatabase(JSON.parse(raw) as Partial<Database>);
  await writeDatabase(database);
  return database;
}

export async function writeDatabase(database: Database): Promise<void> {
  await fs.writeFile(dbPath, JSON.stringify(database, null, 2));
}

export async function getProjects(): Promise<Project[]> {
  const database = await readDatabase();
  return database.projects.filter((project) => !project.archived);
}

export async function getProject(projectId: string): Promise<Project | undefined> {
  const database = await readDatabase();
  return database.projects.find((project) => project.id === projectId);
}

export async function getCharacters(): Promise<Character[]> {
  const database = await readDatabase();
  return database.characters;
}

export async function getAssets(): Promise<Asset[]> {
  const database = await readDatabase();
  return database.assets;
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const database = await readDatabase();
  const now = new Date().toISOString();
  const duration = input.durationPreset === "Custom" ? input.customDuration || "60 sec" : input.durationPreset;
  const title = `${input.topic} ${input.contentType}`.replace(/\s+/g, " ").trim();
  const project: Project = {
    id: `project-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    topic: input.topic,
    niche: input.niche,
    targetAudience: input.targetAudience,
    targetPlatform: input.targetPlatform,
    targetDuration: duration,
    durationPreset: input.durationPreset,
    contentType: input.contentType,
    characterSelection: input.characterSelection,
    setting: input.setting,
    tone: input.tone,
    notes: input.notes,
    status: "Idea",
    version: 1,
    safetyStatus: "Not Checked",
    safetyChecklist: emptyChecklist(safetyItems),
    originalityChecklist: emptyChecklist(originalityItems),
    qualityChecklist: emptyChecklist(qualityItems),
    ideas: [],
    scenePrompts: [],
    feedback: [],
    versionHistory: [
      {
        version: 1,
        changesMade: "Project created",
        feedback: "",
        status: "Idea",
        createdAt: now,
        files: []
      }
    ],
    archived: false,
    createdAt: now,
    updatedAt: now
  };

  database.projects.unshift(project);
  database.logs.unshift(createLogEntry({ action: "Project created", projectId: project.id, version: 1, statusAfter: "Idea" }));
  await writeDatabase(database);
  return project;
}

export async function updateProject(project: Project, action = "Project updated", statusBefore = project.status): Promise<Project> {
  const database = await readDatabase();
  const updated = { ...project, updatedAt: new Date().toISOString() };
  database.projects = database.projects.map((item) => (item.id === project.id ? updated : item));
  database.logs.unshift(
    createLogEntry({
      action,
      projectId: project.id,
      version: project.version,
      statusBefore,
      statusAfter: updated.status
    })
  );
  await writeDatabase(database);
  return updated;
}

export async function toggleKillSwitch(active: boolean): Promise<Settings> {
  const database = await readDatabase();
  database.settings = { ...database.settings, killSwitchActive: active };
  database.logs.unshift(createLogEntry({ action: active ? "Kill switch activated" : "Kill switch deactivated" }));
  await writeDatabase(database);
  return database.settings;
}

function normalizeDatabase(database: Partial<Database>): Database {
  return {
    projects: (database.projects ?? []).filter((project) => !project.id.startsWith("starter-")),
    characters: mergeById(defaultCharacters, (database.characters ?? []).filter((character) => !character.id.startsWith("char-tommy-tractor") && !character.id.startsWith("char-sunny-star"))),
    assets: (database.assets ?? []).filter((asset) => !asset.id.startsWith("asset-")),
    logs: database.logs ?? [],
    settings: { ...defaultSettings, ...(database.settings ?? {}) }
  };
}

function mergeById<T extends { id: string }>(starterItems: T[], existingItems: T[]): T[] {
  const seen = new Set<string>();
  const merged: T[] = [];
  for (const item of [...existingItems, ...starterItems]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }
  return merged;
}
