"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { requiredNegativePrompt, safetyItems, qualityItems } from "@/lib/safety";

type Tab = "Generate" | "Studio" | "Captions" | "Characters" | "Assets" | "Review" | "Export" | "Settings";
type Status = "Draft" | "Generating" | "Script Ready" | "Prompts Ready" | "Editing" | "Ready to Export" | "Exported" | "Needs Review" | "Approved" | "Rejected" | "Revising" | "Final";
type Caption = { id: string; start: number; end: number; text: string };
type Scene = {
  sceneNumber: number;
  start: number;
  end: number;
  backgroundDescription: string;
  characterAction: string;
  cameraMovement: string;
  captionText: string;
  imagePrompt: string;
  animationPrompt: string;
  negativePrompt: string;
};
type GeneratedVideo = {
  id: string;
  title: string;
  topic: string;
  platform: string;
  duration: number;
  contentType: string;
  characterType: string;
  setting: string;
  tone: string;
  hook: string;
  concept: string;
  script: string;
  scenes: Scene[];
  captions: Caption[];
  backgroundPrompt: string;
  characterPrompt: string;
  animationPrompt: string;
  voiceMusic: string;
  tiktokCaption: string;
  instagramCaption: string;
  youtubeTitle: string;
  hashtags: string[];
  aiDisclosure: string;
  safetyNotes: string;
  originalityNotes: string;
  difficultyScore: number;
  viralScore: number;
  status: Status;
  version: number;
  versionHistory: string[];
  reviewFeedback: string[];
  approvedVersion?: number;
  exportedVideoUrl?: string;
  createdAt: string;
  updatedAt: string;
};
type CharacterRecord = {
  id: string;
  name: string;
  type: string;
  personality: string;
  catchphrase: string;
  imagePrompt: string;
  transparentPngPrompt: string;
  voiceStyle: string;
  preferredAnimationPreset: string;
  notes: string;
  locked: boolean;
  createdDate: string;
  lastUsedDate: string;
};
type AssetRecord = {
  id: string;
  fileName: string;
  type: string;
  tags: string;
  relatedProject: string;
  relatedCharacter: string;
  notes: string;
  createdDate: string;
  lastUsedDate: string;
};
type CanvasCharacter = {
  id: string;
  name: string;
  image: HTMLImageElement;
  x: number;
  y: number;
  scale: number;
  preset: string;
};

const tabs: Tab[] = ["Generate", "Studio", "Captions", "Characters", "Assets", "Review", "Export", "Settings"];
const masterStyle =
  "Colourful 3D toy-like cartoon style, bright soft lighting, rounded shapes, friendly fictional animated characters, vertical 9:16, 1080x1920, safe for general audiences, non-realistic, not photorealistic.";
const disclosure = "AI-generated fictional cartoon animation. No real people are shown.";

const emptyGenerator = {
  topic: "",
  platform: "All",
  duration: "60",
  customDuration: "",
  contentType: "random",
  characterType: "random",
  setting: "random",
  tone: "wholesome",
  notes: ""
};

export function FactoryStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const previewStartRef = useRef(0);
  const dragRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const exportChunks = useRef<Blob[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("Generate");
  const [generator, setGenerator] = useState(emptyGenerator);
  const [project, setProject] = useState<GeneratedVideo>(() => makeVideoPackage({ ...emptyGenerator, topic: "A tiny toy surprise" }, "initial"));
  const [savedProjects, setSavedProjects] = useState<GeneratedVideo[]>([]);
  const [characters, setCharacters] = useState<CanvasCharacter[]>([]);
  const [selectedCharacterId, setSelectedCharacterId] = useState("");
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null);
  const [cameraZoom, setCameraZoom] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [characterLibrary, setCharacterLibrary] = useState<CharacterRecord[]>([]);
  const [assetLibrary, setAssetLibrary] = useState<AssetRecord[]>([]);
  const [safetyChecklist, setSafetyChecklist] = useState<Record<string, boolean>>(() => Object.fromEntries(safetyItems.map((item) => [item, false])));
  const [qualityChecklist, setQualityChecklist] = useState<Record<string, boolean>>(() => Object.fromEntries(qualityItems.map((item) => [item, false])));
  const [reviewFeedback, setReviewFeedback] = useState("");
  const [exportStatus, setExportStatus] = useState<"Ready" | "Recording" | "Processing" | "Complete" | "Failed">("Ready");
  const [exportDuration, setExportDuration] = useState("60");
  const [customExportDuration, setCustomExportDuration] = useState("");
  const [exportUrl, setExportUrl] = useState("");
  const [exportWarning, setExportWarning] = useState("");
  const [captionWarnings, setCaptionWarnings] = useState<string[]>([]);
  const [audioSkipped, setAudioSkipped] = useState(false);
  const selectedCharacter = characters.find((character) => character.id === selectedCharacterId);
  const qualityScore = useMemo(() => Math.round((Object.values(qualityChecklist).filter(Boolean).length / qualityItems.length) * 100), [qualityChecklist]);
  const safetyPassed = Object.values(safetyChecklist).every(Boolean);

  useEffect(() => {
    setSavedProjects(readStorage("factory-projects", []));
    setCharacterLibrary(readStorage("factory-characters", []));
    setAssetLibrary(readStorage("factory-assets", []));
  }, []);

  useEffect(() => {
    drawCanvas(0);
  });

  function updateGenerator(name: string, value: string) {
    setGenerator((current) => ({ ...current, [name]: value }));
  }

  function generateNew(mode: "single" | "ten" | "regenerate" | "more" | "surprise") {
    const seed = mode === "surprise" ? String(Date.now()) : `${generator.topic}-${mode}-${Date.now()}`;
    const base = mode === "surprise" ? surpriseInput() : generator;
    const next = makeVideoPackage(base, seed);
    setProject(next);
    setSafetyChecklist(Object.fromEntries(safetyItems.map((item) => [item, item.includes("AI-generated") ? true : false])));
    setQualityChecklist(Object.fromEntries(qualityItems.map((item) => [item, ["Video is vertical 9:16", "Hook is clear in first 3 seconds"].includes(item)])));
    setActiveTab(mode === "ten" ? "Generate" : "Studio");
    if (mode === "ten") {
      const ideas = Array.from({ length: 10 }, (_, index) => makeVideoPackage(base, `${seed}-${index}`));
      const updated = mergeProjects(ideas, readStorage("factory-projects", []));
      writeStorage("factory-projects", updated);
      setSavedProjects(updated);
    }
  }

  function modifyScript(instruction: string) {
    const next = {
      ...project,
      script: `${project.script}\n\nRevision note: ${instruction}. Keep content fictional, toy-like, original, and safe.`,
      status: "Revising" as Status,
      version: project.version + 1,
      versionHistory: [`v${project.version + 1}: ${instruction}`, ...project.versionHistory],
      updatedAt: new Date().toISOString()
    };
    setProject(next);
  }

  function regeneratePrompts(flavour: string) {
    setProject((current) => ({
      ...current,
      scenes: current.scenes.map((scene) => ({
        ...scene,
        imagePrompt: `${scene.imagePrompt} ${flavour}.`,
        animationPrompt: `${scene.animationPrompt} ${flavour}.`
      })),
      status: "Prompts Ready",
      updatedAt: new Date().toISOString()
    }));
  }

  function generateCaptionsFromScript(style = "simple clean captions") {
    const captions = project.scenes.map((scene) => ({
      id: makeId(),
      start: scene.start,
      end: scene.end,
      text: styleCaption(scene.captionText, style)
    }));
    setProject((current) => ({ ...current, captions, status: "Editing", updatedAt: new Date().toISOString() }));
  }

  function validateCaptions() {
    const warnings: string[] = [];
    if (!project.captions.length) warnings.push("There are no captions.");
    project.captions.forEach((caption, index) => {
      if (caption.start < 0 || caption.end < 0) warnings.push(`Caption ${index + 1} has a negative time.`);
      if (caption.start >= caption.end) warnings.push(`Caption ${index + 1} starts after it ends.`);
      if (caption.text.length > 70) warnings.push(`Caption ${index + 1} is long for short-form video.`);
      if (caption.end > project.duration) warnings.push(`Caption ${index + 1} goes past the selected video duration.`);
      const overlaps = project.captions.some((other, otherIndex) => otherIndex !== index && caption.start < other.end && caption.end > other.start);
      if (overlaps) warnings.push(`Caption ${index + 1} overlaps another caption.`);
    });
    setCaptionWarnings([...new Set(warnings)]);
  }

  function saveProject() {
    const metaProject = { ...project, exportedVideoUrl: exportUrl || project.exportedVideoUrl, updatedAt: new Date().toISOString() };
    const updated = mergeProjects([metaProject], savedProjects);
    writeStorage("factory-projects", updated);
    setSavedProjects(updated);
  }

  function loadProject(id: string) {
    const found = savedProjects.find((item) => item.id === id);
    if (found) {
      setProject(found);
      setActiveTab("Studio");
    }
  }

  function duplicateProject(id: string) {
    const found = savedProjects.find((item) => item.id === id);
    if (!found) return;
    const copy = { ...found, id: makeId(), title: `${found.title} Copy`, status: "Draft" as Status, version: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    const updated = [copy, ...savedProjects];
    writeStorage("factory-projects", updated);
    setSavedProjects(updated);
  }

  function deleteProject(id: string) {
    const updated = savedProjects.filter((item) => item.id !== id);
    writeStorage("factory-projects", updated);
    setSavedProjects(updated);
  }

  function newProject() {
    setProject(makeVideoPackage({ ...emptyGenerator, topic: "" }, String(Date.now())));
    setCharacters([]);
    setBackgroundImage(null);
    setExportUrl("");
    setActiveTab("Generate");
  }

  async function handleBackgroundUpload(file?: File) {
    if (!file) return;
    setBackgroundImage(await loadImage(file));
    addAsset(file.name, "backgrounds", project.id, "", "Uploaded canvas background");
  }

  async function handleCharactersUpload(files: FileList | null) {
    if (!files) return;
    const loaded = await Promise.all(Array.from(files).map(async (file) => ({
      id: makeId(),
      name: file.name.replace(/\.[^.]+$/, ""),
      image: await loadImage(file),
      x: 540,
      y: 1120,
      scale: 0.75,
      preset: "bounce"
    })));
    setCharacters((current) => [...current, ...loaded]);
    setSelectedCharacterId(loaded[0]?.id || selectedCharacterId);
    loaded.forEach((character) => addAsset(character.name, "character PNGs", project.id, character.name, "Uploaded transparent character PNG"));
  }

  function generateCharacter() {
    const type = (document.getElementById("character-type") as HTMLInputElement)?.value || "toy vehicle";
    const personality = (document.getElementById("character-personality") as HTMLInputElement)?.value || "curious and helpful";
    const colour = (document.getElementById("character-colour") as HTMLInputElement)?.value || "bright teal and mango";
    const name = `${sample(["Bibi", "Toto", "Nori", "Zippy", "Momo"])} ${sample(["Spark", "Button", "Wheels", "Pebble", "Pop"])}`;
    const record: CharacterRecord = {
      id: makeId(),
      name,
      type,
      personality,
      catchphrase: "Let's try it together!",
      imagePrompt: `${masterStyle} Original ${type} character, ${colour} colour theme, ${personality}, rounded toy-like shapes, no real people.`,
      transparentPngPrompt: `${masterStyle} Original ${type} character as transparent PNG, full body, clean edge, ${colour} colour theme.`,
      voiceStyle: "Playful fictional character voice, not imitating a real child.",
      preferredAnimationPreset: sample(["bounce", "dance", "blink", "mouth", "clap"]),
      notes: "Generated locally. Lock design before reusing across videos.",
      locked: false,
      createdDate: new Date().toISOString(),
      lastUsedDate: new Date().toISOString()
    };
    const updated = [record, ...characterLibrary];
    writeStorage("factory-characters", updated);
    setCharacterLibrary(updated);
  }

  function addAsset(fileName: string, type: string, relatedProject = project.id, relatedCharacter = "", notes = "") {
    const record: AssetRecord = {
      id: makeId(),
      fileName,
      type,
      tags: type,
      relatedProject,
      relatedCharacter,
      notes,
      createdDate: new Date().toISOString(),
      lastUsedDate: new Date().toISOString()
    };
    const updated = [record, ...assetLibrary];
    writeStorage("factory-assets", updated);
    setAssetLibrary(updated);
  }

  function preview() {
    setPlaying(true);
    previewStartRef.current = performance.now();
    setStartTime(previewStartRef.current);
    audioRef.current?.play().catch(() => undefined);
    animate(performance.now());
  }

  function stop() {
    setPlaying(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    drawCanvas(0);
  }

  function animate(now: number) {
    const time = (now - previewStartRef.current) / 1000;
    drawCanvas(time);
    rafRef.current = requestAnimationFrame(animate);
  }

  function drawCanvas(time: number) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    if (cameraZoom) {
      const zoom = 1 + Math.min(time / 20, 1) * 0.1;
      ctx.translate(540, 960);
      ctx.scale(zoom, zoom);
      ctx.translate(-540, -960);
    }
    if (backgroundImage) drawCover(ctx, backgroundImage, canvas.width, canvas.height);
    else drawPlaceholder(ctx, project.setting);
    characters.forEach((character) => drawCharacter(ctx, character, time));
    ctx.restore();
    drawCaption(ctx, project.captions.find((caption) => time >= caption.start && time <= caption.end)?.text || "", canvas.width, canvas.height);
  }

  function canvasPoint(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function onCanvasPointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    const point = canvasPoint(event);
    const hit = [...characters].reverse().find((character) => {
      const width = character.image.width * character.scale;
      const height = character.image.height * character.scale;
      return point.x >= character.x - width / 2 && point.x <= character.x + width / 2 && point.y >= character.y - height / 2 && point.y <= character.y + height / 2;
    });
    if (!hit) return;
    setSelectedCharacterId(hit.id);
    dragRef.current = { id: hit.id, offsetX: point.x - hit.x, offsetY: point.y - hit.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onCanvasPointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragRef.current) return;
    const point = canvasPoint(event);
    const drag = dragRef.current;
    setCharacters((current) => current.map((character) => character.id === drag.id ? { ...character, x: point.x - drag.offsetX, y: point.y - drag.offsetY } : character));
  }

  function onCanvasPointerUp() {
    dragRef.current = null;
  }

  async function exportVideo() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const duration = Number(exportDuration === "custom" ? customExportDuration || project.duration : exportDuration);
    const failures = exportChecklist(duration).filter((item) => !item.ok);
    if (failures.length && !window.confirm(`Export checklist warnings:\n${failures.map((item) => `- ${item.label}`).join("\n")}\n\nExport anyway?`)) return;
    setExportStatus("Recording");
    setExportWarning("");
    exportChunks.current = [];
    const stream = canvas.captureStream(30);
    if (audioRef.current?.src) {
      try {
        const audioContext = new AudioContext();
        const source = audioContext.createMediaElementSource(audioRef.current);
        const destination = audioContext.createMediaStreamDestination();
        source.connect(destination);
        source.connect(audioContext.destination);
        destination.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      } catch {
        setExportWarning("Audio could not be merged into the browser recording. Add audio later in CapCut, HandBrake, FFmpeg, or another editor.");
      }
    }
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    recorder.ondataavailable = (event) => {
      if (event.data.size) exportChunks.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(exportChunks.current, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      setExportUrl(url);
      setProject((current) => ({ ...current, exportedVideoUrl: url, status: "Exported", updatedAt: new Date().toISOString() }));
      setQualityChecklist((current) => ({ ...current, "Export completed successfully": true }));
      setExportStatus("Complete");
    };
    stop();
    setStartTime(performance.now());
    if (audioRef.current?.src) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => setExportWarning("Audio playback was blocked. The exported WebM may be silent."));
    }
    recorder.start();
    const exportStart = performance.now();
    const tick = (now: number) => {
      const t = (now - exportStart) / 1000;
      drawCanvas(t);
      if (t < duration) requestAnimationFrame(tick);
      else {
        setExportStatus("Processing");
        recorder.stop();
        audioRef.current?.pause();
      }
    };
    requestAnimationFrame(tick);
  }

  function exportChecklist(duration: number) {
    return [
      { label: "background added", ok: Boolean(backgroundImage) },
      { label: "at least one character added", ok: characters.length > 0 },
      { label: "captions added", ok: project.captions.length > 0 },
      { label: "audio added or intentionally skipped", ok: Boolean(audioRef.current?.src) || audioSkipped },
      { label: "safety checklist passed", ok: safetyPassed },
      { label: "AI disclosure included", ok: project.aiDisclosure.includes("AI-generated") },
      { label: "video duration selected", ok: duration > 0 }
    ];
  }

  function approve() {
    if (!safetyPassed) return;
    setProject((current) => ({ ...current, status: "Approved", approvedVersion: current.version, updatedAt: new Date().toISOString() }));
  }

  function revise(command = "Revision requested") {
    setProject((current) => ({
      ...current,
      status: "Rejected",
      version: current.version + 1,
      reviewFeedback: [reviewFeedback || command, ...current.reviewFeedback],
      versionHistory: [`v${current.version + 1}: ${reviewFeedback || command}`, ...current.versionHistory],
      updatedAt: new Date().toISOString()
    }));
    setReviewFeedback("");
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <section className="grid gap-5 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-panel border border-slate-200 bg-white p-4 shadow-soft lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-black uppercase text-ocean">Private Factory</p>
          <h1 className="mt-1 text-xl font-black text-ink">Infinite Cartoon Shorts</h1>
          <nav className="mt-5 grid gap-2" aria-label="Factory tabs">
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`rounded-panel px-3 py-2 text-left text-sm font-black ${activeTab === tab ? "bg-ocean text-white" : "bg-slate-100 text-slate-700"}`} type="button">
                {tab}
              </button>
            ))}
          </nav>
          <div className="mt-5 rounded-panel bg-slate-50 p-3 text-xs font-bold text-slate-600">
            Status: <span className="text-ink">{project.status}</span><br />
            Version: v{project.version}<br />
            Quality: {qualityScore}/100
          </div>
        </aside>

        <section className="grid gap-5">
          {activeTab === "Generate" && (
            <Panel title="Generate Video">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                <Input label="Topic or niche" value={generator.topic} onChange={(value) => updateGenerator("topic", value)} placeholder="tiny truck sharing song" />
                <Select label="Target platform" value={generator.platform} onChange={(value) => updateGenerator("platform", value)} options={["TikTok", "YouTube Shorts", "Instagram Reels", "All"]} />
                <Select label="Duration" value={generator.duration} onChange={(value) => updateGenerator("duration", value)} options={["15", "30", "60", "90", "custom"]} />
                {generator.duration === "custom" && <Input label="Custom seconds" value={generator.customDuration} onChange={(value) => updateGenerator("customDuration", value)} />}
                <Select label="Content type" value={generator.contentType} onChange={(value) => updateGenerator("contentType", value)} options={["song", "funny skit", "learning video", "counting video", "vehicle cartoon", "animal cartoon", "story", "mystery", "challenge", "random"]} />
                <Select label="Main character type" value={generator.characterType} onChange={(value) => updateGenerator("characterType", value)} options={["animal", "toy vehicle", "robot", "magical object", "cartoon object", "random"]} />
                <Select label="Setting" value={generator.setting} onChange={(value) => updateGenerator("setting", value)} options={["classroom-style cartoon", "farm", "toy road", "rainbow stage", "forest", "space", "underwater", "random"]} />
                <Select label="Tone" value={generator.tone} onChange={(value) => updateGenerator("tone", value)} options={["funny", "cute", "energetic", "wholesome", "mysterious", "educational"]} />
                <label className="grid gap-2 text-sm font-bold text-slate-600 xl:col-span-3">
                  Notes / extra instructions
                  <textarea value={generator.notes} onChange={(event) => updateGenerator("notes", event.target.value)} rows={3} className="rounded-panel border border-slate-200 px-3 py-3 text-ink" />
                </label>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Action label="Generate New Video" onClick={() => generateNew("single")} />
                <Action label="Generate 10 Ideas" onClick={() => generateNew("ten")} />
                <Action label="Regenerate" onClick={() => generateNew("regenerate")} />
                <Action label="Make More Like This" onClick={() => generateNew("more")} />
                <Action label="Surprise Me" onClick={() => generateNew("surprise")} />
              </div>
              <GeneratedOutput project={project} />
            </Panel>
          )}

          {activeTab === "Studio" && (
            <Panel title="Canvas Animation Studio">
              <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
                <div className="grid place-items-center rounded-panel bg-slate-200 p-4">
                  <canvas
                    ref={canvasRef}
                    width={1080}
                    height={1920}
                    onPointerDown={onCanvasPointerDown}
                    onPointerMove={onCanvasPointerMove}
                    onPointerUp={onCanvasPointerUp}
                    onPointerCancel={onCanvasPointerUp}
                    className="aspect-[9/16] max-h-[760px] w-auto touch-none rounded-panel bg-white shadow-soft"
                  />
                </div>
                <div className="grid gap-3">
                  <FileInput label="Background image" accept="image/*" onChange={(files) => handleBackgroundUpload(files?.[0])} />
                  <FileInput label="Character PNGs" accept="image/png,image/*" multiple onChange={handleCharactersUpload} />
                  <FileInput label="Audio/music" accept="audio/*" onChange={(files) => {
                    const file = files?.[0];
                    if (!file || !audioRef.current) return;
                    audioRef.current.src = URL.createObjectURL(file);
                    setAudioSkipped(false);
                    addAsset(file.name, "audio/music", project.id, "", "Uploaded audio file");
                  }} />
                  <audio ref={audioRef} controls className="w-full" />
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    <input type="checkbox" checked={cameraZoom} onChange={(event) => setCameraZoom(event.target.checked)} /> Slow camera zoom
                  </label>
                  {selectedCharacter && (
                    <div className="rounded-panel bg-slate-50 p-3">
                      <p className="font-black text-ink">{selectedCharacter.name}</p>
                      <Select label="Animation preset" value={selectedCharacter.preset} onChange={(preset) => setCharacters((current) => current.map((item) => item.id === selectedCharacter.id ? { ...item, preset } : item))} options={["bounce", "clap", "wiggle", "dance", "blink", "mouth", "slide in", "spin", "jump"]} />
                      <label className="mt-3 grid gap-2 text-sm font-bold text-slate-600">Scale
                        <input type="range" min="0.2" max="2.5" step="0.05" value={selectedCharacter.scale} onChange={(event) => setCharacters((current) => current.map((item) => item.id === selectedCharacter.id ? { ...item, scale: Number(event.target.value) } : item))} />
                      </label>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <Input label="X" value={String(Math.round(selectedCharacter.x))} onChange={(value) => setCharacters((current) => current.map((item) => item.id === selectedCharacter.id ? { ...item, x: Number(value) } : item))} />
                        <Input label="Y" value={String(Math.round(selectedCharacter.y))} onChange={(value) => setCharacters((current) => current.map((item) => item.id === selectedCharacter.id ? { ...item, y: Number(value) } : item))} />
                      </div>
                    </div>
                  )}
                  <select value={selectedCharacterId} onChange={(event) => setSelectedCharacterId(event.target.value)} className="rounded-panel border border-slate-200 px-3 py-3">
                    <option value="">Select character</option>
                    {characters.map((character) => <option key={character.id} value={character.id}>{character.name}</option>)}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <Action label="Preview" onClick={preview} />
                    <Action label="Stop" onClick={stop} variant="muted" />
                  </div>
                </div>
              </div>
            </Panel>
          )}

          {activeTab === "Captions" && (
            <Panel title="Caption Manager">
              <div className="flex flex-wrap gap-2">
                <Action label="Generate captions from script" onClick={() => generateCaptionsFromScript()} />
                <Action label="Clear all captions" onClick={() => setProject((current) => ({ ...current, captions: [] }))} variant="muted" />
                <Action label="Sort by start time" onClick={() => setProject((current) => ({ ...current, captions: [...current.captions].sort((a, b) => a.start - b.start) }))} variant="muted" />
                <Action label="Validate timing" onClick={validateCaptions} variant="muted" />
                <Action label="Export JSON" onClick={() => downloadJson(project.captions, `${slug(project.title)}-captions.json`)} variant="muted" />
              </div>
              <div className="mt-4 grid gap-2">
                {project.captions.map((caption) => (
                  <div key={caption.id} className="grid gap-2 rounded-panel border border-slate-200 bg-slate-50 p-3 md:grid-cols-[90px_90px_1fr_90px]">
                    <input type="number" value={caption.start} onChange={(event) => updateCaption(caption.id, { start: Number(event.target.value) }, setProject)} className="rounded-panel border border-slate-200 px-2 py-2" />
                    <input type="number" value={caption.end} onChange={(event) => updateCaption(caption.id, { end: Number(event.target.value) }, setProject)} className="rounded-panel border border-slate-200 px-2 py-2" />
                    <input value={caption.text} onChange={(event) => updateCaption(caption.id, { text: event.target.value }, setProject)} className="rounded-panel border border-slate-200 px-2 py-2" />
                    <button onClick={() => setProject((current) => ({ ...current, captions: [...current.captions, { ...caption, id: makeId(), start: caption.end, end: caption.end + (caption.end - caption.start) }] }))} className="rounded-panel bg-slate-200 px-2 py-2 text-sm font-black" type="button">Duplicate</button>
                  </div>
                ))}
              </div>
              {captionWarnings.length ? <WarningList warnings={captionWarnings} /> : null}
            </Panel>
          )}

          {activeTab === "Characters" && (
            <Panel title="Character Generator and Library">
              <div className="grid gap-3 md:grid-cols-3">
                <Input id="character-type" label="Character type" placeholder="animal, toy vehicle, robot" />
                <Input id="character-personality" label="Personality" placeholder="curious and brave" />
                <Input id="character-colour" label="Colour theme" placeholder="teal, mango, lavender" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Action label="Generate Character" onClick={generateCharacter} />
                <Action label="Make Similar Character" onClick={generateCharacter} variant="muted" />
                <Action label="Regenerate Name" onClick={generateCharacter} variant="muted" />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {characterLibrary.map((character) => (
                  <article key={character.id} className="rounded-panel border border-slate-200 bg-white p-4">
                    <h3 className="text-lg font-black text-ink">{character.name}</h3>
                    <p className="text-sm font-bold text-ocean">{character.type}</p>
                    <p className="mt-2 text-sm text-slate-600">{character.personality}</p>
                    <p className="mt-2 text-xs text-slate-500">{character.imagePrompt}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => setProject((current) => ({ ...current, characterType: character.type, characterPrompt: character.imagePrompt }))} className="rounded-panel bg-ocean px-3 py-2 text-xs font-black text-white" type="button">Use in Current Video</button>
                      <button onClick={() => {
                        const updated = characterLibrary.map((item) => item.id === character.id ? { ...item, locked: !item.locked } : item);
                        writeStorage("factory-characters", updated);
                        setCharacterLibrary(updated);
                      }} className="rounded-panel bg-slate-100 px-3 py-2 text-xs font-black" type="button">{character.locked ? "Design Locked" : "Lock Character Design"}</button>
                    </div>
                  </article>
                ))}
              </div>
            </Panel>
          )}

          {activeTab === "Assets" && (
            <Panel title="Asset Manager">
              <div className="flex flex-wrap gap-2">
                <FileInput label="Upload Asset" accept="image/*,audio/*,video/*,.json,.srt,.vtt" onChange={(files) => files?.[0] && addAsset(files[0].name, "uploaded asset", project.id, "", "Manual asset upload")} />
                <Action label="Export Asset List" onClick={() => downloadJson(assetLibrary, "factory-assets.json")} variant="muted" />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {assetLibrary.map((asset) => (
                  <article key={asset.id} className="rounded-panel border border-slate-200 bg-white p-4">
                    <p className="text-xs font-black uppercase text-ocean">{asset.type}</p>
                    <h3 className="text-lg font-black text-ink">{asset.fileName}</h3>
                    <p className="mt-2 text-sm text-slate-600">{asset.notes}</p>
                    <p className="mt-2 text-xs text-slate-500">{asset.tags}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button className="rounded-panel bg-slate-100 px-3 py-2 text-xs font-black" type="button">Reuse Asset</button>
                      <button onClick={() => setAssetLibrary((current) => {
                        const updated = current.filter((item) => item.id !== asset.id);
                        writeStorage("factory-assets", updated);
                        return updated;
                      })} className="rounded-panel bg-red-50 px-3 py-2 text-xs font-black text-red-700" type="button">Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            </Panel>
          )}

          {activeTab === "Review" && (
            <Panel title="Review and Revision">
              <div className="grid gap-5 xl:grid-cols-[280px_1fr]">
                <div className="rounded-panel bg-slate-900 p-3">
                  {exportUrl ? <video src={exportUrl} controls className="aspect-[9/16] w-full rounded-panel" /> : <div className="grid aspect-[9/16] place-items-center rounded-panel bg-slate-800 p-4 text-center text-sm font-bold text-white">Exported video preview appears here.</div>}
                </div>
                <div className="grid gap-4">
                  <GeneratedOutput project={project} />
                  <Checklist title="Safety Checklist" items={safetyItems} value={safetyChecklist} onChange={setSafetyChecklist} />
                  <Checklist title={`Quality Checklist (${qualityScore}/100)`} items={qualityItems} value={qualityChecklist} onChange={setQualityChecklist} />
                  {qualityScore < 75 && <p className="rounded-panel bg-amber-50 p-3 text-sm font-black text-amber-900">Recommended: revise before posting.</p>}
                  <textarea value={reviewFeedback} onChange={(event) => setReviewFeedback(event.target.value)} rows={3} placeholder="Revision feedback" className="rounded-panel border border-slate-200 px-3 py-3" />
                  <div className="flex flex-wrap gap-2">
                    <button disabled={!safetyPassed} onClick={approve} className="rounded-panel bg-green-700 px-4 py-3 text-sm font-black text-white disabled:opacity-40" type="button">YES: Approve</button>
                    <Action label="NO: Revise" onClick={() => revise()} variant="danger" />
                    {["fix based on my feedback", "rewrite script only", "revise captions only", "revise hashtags only", "revise scene prompts only", "make video shorter", "make video longer", "make safer", "make more engaging", "make more original"].map((command) => (
                      <button key={command} onClick={() => revise(command)} className="rounded-panel bg-slate-100 px-3 py-2 text-xs font-black text-slate-700" type="button">{command}</button>
                    ))}
                  </div>
                  <div className="rounded-panel bg-slate-50 p-3 text-sm text-slate-700">
                    <h3 className="font-black text-ink">Version History</h3>
                    {project.versionHistory.map((entry) => <p key={entry}>{entry}</p>)}
                  </div>
                </div>
              </div>
            </Panel>
          )}

          {activeTab === "Export" && (
            <Panel title="Export Video">
              <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
                <div>{exportUrl ? <video src={exportUrl} controls className="aspect-[9/16] max-h-[640px] rounded-panel bg-slate-900" /> : <div className="grid aspect-[9/16] max-h-[640px] place-items-center rounded-panel bg-slate-900 p-6 text-center font-bold text-white">Export preview area</div>}</div>
                <div className="grid gap-3">
                  <Select label="Export duration" value={exportDuration} onChange={setExportDuration} options={["15", "30", "60", "90", "custom"]} />
                  {exportDuration === "custom" && <Input label="Custom seconds" value={customExportDuration} onChange={setCustomExportDuration} />}
                  <label className="flex items-center gap-2 text-sm font-bold text-slate-700"><input type="checkbox" checked={audioSkipped} onChange={(event) => setAudioSkipped(event.target.checked)} /> Audio intentionally skipped</label>
                  <p className="rounded-panel bg-slate-50 p-3 text-sm font-black text-slate-700">Export status: {exportStatus}</p>
                  <ul className="grid gap-1 text-sm text-slate-700">
                    {exportChecklist(Number(exportDuration === "custom" ? customExportDuration || project.duration : exportDuration)).map((item) => <li key={item.label}>{item.ok ? "✓" : "!"} {item.label}</li>)}
                  </ul>
                  <Action label="Export Video" onClick={exportVideo} />
                  {exportUrl && <a href={exportUrl} download={`${slug(project.title)}-${new Date().toISOString().slice(0, 10)}.webm`} className="rounded-panel bg-green-700 px-4 py-3 text-center text-sm font-black text-white">Download WebM</a>}
                  {exportWarning && <p className="rounded-panel bg-amber-50 p-3 text-sm font-bold text-amber-900">{exportWarning}</p>}
                  <div className="rounded-panel bg-slate-50 p-3 text-sm text-slate-700">
                    <p className="font-black text-ink">WebM can be converted to MP4 using CapCut, HandBrake, or FFmpeg.</p>
                    <code className="mt-2 block break-all rounded-panel bg-slate-900 p-2 text-xs text-white">ffmpeg -i exported-video.webm -c:v libx264 -c:a aac final-video.mp4</code>
                  </div>
                </div>
              </div>
            </Panel>
          )}

          {activeTab === "Settings" && (
            <Panel title="Settings and LocalStorage">
              <div className="grid gap-3 md:grid-cols-2">
                <Select label="Default duration" value={generator.duration} onChange={(value) => updateGenerator("duration", value)} options={["15", "30", "60", "90"]} />
                <Select label="Default platform" value={generator.platform} onChange={(value) => updateGenerator("platform", value)} options={["TikTok", "YouTube Shorts", "Instagram Reels", "All"]} />
                <Select label="Default content type" value={generator.contentType} onChange={(value) => updateGenerator("contentType", value)} options={["song", "funny skit", "learning video", "counting video", "vehicle cartoon", "animal cartoon", "story", "mystery", "challenge"]} />
                <Select label="Default caption style" value="simple clean captions" onChange={() => undefined} options={["bold viral captions", "nursery rhyme captions", "story captions", "educational captions", "funny skit captions", "simple clean captions"]} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Action label="Save Project" onClick={saveProject} />
                <Action label="New Project" onClick={newProject} variant="muted" />
                <Action label="Reset Project" onClick={newProject} variant="danger" />
                <Action label="Clear all saved projects" onClick={() => {
                  writeStorage("factory-projects", []);
                  setSavedProjects([]);
                }} variant="danger" />
              </div>
              <div className="mt-4 grid gap-3">
                {savedProjects.map((saved) => (
                  <div key={saved.id} className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-slate-200 bg-white p-3">
                    <div>
                      <p className="font-black text-ink">{saved.title}</p>
                      <p className="text-xs text-slate-500">{saved.status} • v{saved.version} • uploaded files may need to be reloaded after refresh</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => loadProject(saved.id)} className="rounded-panel bg-ocean px-3 py-2 text-xs font-black text-white" type="button">Load Project</button>
                      <button onClick={() => duplicateProject(saved.id)} className="rounded-panel bg-slate-100 px-3 py-2 text-xs font-black" type="button">Duplicate</button>
                      <button onClick={() => deleteProject(saved.id)} className="rounded-panel bg-red-50 px-3 py-2 text-xs font-black text-red-700" type="button">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          <Panel title="Export Help">
            <ol className="grid gap-1 pl-5 text-sm text-slate-700" style={{ listStyle: "decimal" }}>
              <li>Enter a topic or click Surprise Me.</li>
              <li>Generate video idea, script, captions, and prompts.</li>
              <li>Generate or upload background and transparent character PNGs.</li>
              <li>Position characters, choose presets, add audio if wanted.</li>
              <li>Preview, export, review, approve, or revise.</li>
            </ol>
          </Panel>
        </section>
      </section>
    </main>
  );
}

function makeVideoPackage(input: typeof emptyGenerator, seed: string): GeneratedVideo {
  const topic = input.topic || sample(["rainbow button song", "tiny space robot dance", "toy truck sharing game", "underwater counting bubbles"]);
  const duration = Number(input.duration === "custom" ? input.customDuration || 60 : input.duration);
  const platform = input.platform;
  const contentType = input.contentType === "random" ? sample(["song", "funny skit", "learning video", "counting video", "vehicle cartoon", "animal cartoon", "story", "mystery", "challenge"]) : input.contentType;
  const characterType = input.characterType === "random" ? sample(["animal", "toy vehicle", "robot", "magical object", "cartoon object"]) : input.characterType;
  const setting = input.setting === "random" ? sample(["classroom-style cartoon", "farm", "toy road", "rainbow stage", "forest", "space", "underwater"]) : input.setting;
  const title = titleCase(`${sample(["Tiny", "Happy", "Silly", "Magic", "Bouncy"])} ${topic}`);
  const hook = `Wait, why is the ${topic.toLowerCase()} moving?`;
  const scenes = buildScenes(duration, topic, setting, characterType);
  const captions = scenes.map((scene) => ({ id: makeId(), start: scene.start, end: scene.end, text: scene.captionText }));
  const hashSeed = Math.abs(seed.split("").reduce((total, char) => total + char.charCodeAt(0), 0));
  return {
    id: makeId(),
    title,
    topic,
    platform,
    duration,
    contentType,
    characterType,
    setting,
    tone: input.tone,
    hook,
    concept: `A private original ${duration}-second ${contentType} where a fictional ${characterType} explores ${topic} in a ${setting}.`,
    script: scriptFromScenes(scenes, topic, characterType),
    scenes,
    captions,
    backgroundPrompt: `${masterStyle} ${setting}, clean background, no real location, designed for ${topic}.`,
    characterPrompt: `${masterStyle} Original ${characterType} character for ${topic}, clearly fictional, toy-like, rounded, not a real person.`,
    animationPrompt: "Use bounce, wiggle, blink, mouth open/close, simple dance, slow camera zoom, slide in, spin, and jump only where they fit.",
    voiceMusic: "Playful fictional character voice, simple nursery-rhyme melody, soft toy percussion, no copied songs.",
    tiktokCaption: `${hook} A tiny original cartoon moment. ${disclosure}`,
    instagramCaption: `A bright fictional cartoon short about ${topic}. ${disclosure}`,
    youtubeTitle: `${title} #Shorts`,
    hashtags: ["#cartoonshorts", "#aianimation", "#fictionalcartoon", `#${slug(topic).replaceAll("-", "")}`, `#${slug(characterType).replaceAll("-", "")}`],
    aiDisclosure: disclosure,
    safetyNotes: "Fictional, cartoon, toy-like, non-realistic. No real people, real schools, real locations, copied creators, copyrighted characters, or personal information.",
    originalityNotes: "Generated from broad patterns only. Do not copy exact scripts, captions, songs, thumbnails, or creator styles.",
    difficultyScore: 3 + (hashSeed % 7),
    viralScore: 4 + (hashSeed % 7),
    status: "Script Ready",
    version: 1,
    versionHistory: ["v1: Generated original video package"],
    reviewFeedback: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function buildScenes(duration: number, topic: string, setting: string, characterType: string): Scene[] {
  const cuts = duration <= 30 ? [0, 3, 10, duration - 5, duration] : duration >= 90 ? [0, 3, 12, 65, 82, duration] : [0, 3, 10, 45, 55, duration];
  return cuts.slice(0, -1).map((start, index) => {
    const end = cuts[index + 1];
    const caption = [
      `Look at the ${topic}!`,
      `A ${characterType} finds a clue.`,
      `Bounce, wiggle, try again.`,
      `The surprise becomes a song.`,
      `Loop back and play again.`
    ][index] || `Keep going with ${topic}.`;
    return {
      sceneNumber: index + 1,
      start,
      end,
      backgroundDescription: `${setting} with clean toy-like props and no real location details.`,
      characterAction: ["slide in and point", "bounce twice", "dance side to side", "celebrate with a jump", "wave and reset"][index] || "gentle bounce",
      cameraMovement: index === 0 ? "quick gentle push-in" : "steady vertical frame with soft zoom",
      captionText: caption,
      imagePrompt: `${masterStyle} Scene ${index + 1}: ${caption}, ${setting}, original ${characterType}, no real people.`,
      animationPrompt: `Animate the character to ${["slide in and point", "bounce twice", "dance side to side", "celebrate with a jump", "wave and reset"][index] || "move gently"}.`,
      negativePrompt: requiredNegativePrompt
    };
  });
}

function scriptFromScenes(scenes: Scene[], topic: string, characterType: string) {
  return scenes.map((scene, index) => `${scene.start}-${scene.end} sec: ${index === 0 ? "Strong hook" : `Scene ${scene.sceneNumber}`}. A fictional ${characterType} explores ${topic}. Caption: "${scene.captionText}" Action: ${scene.characterAction}. Camera: ${scene.cameraMovement}.`).join("\n");
}

function GeneratedOutput({ project }: { project: GeneratedVideo }) {
  return (
    <div className="mt-5 grid gap-4">
      <div className="rounded-panel bg-slate-50 p-4">
        <h2 className="text-2xl font-black text-ink">{project.title}</h2>
        <p className="mt-1 text-sm font-bold text-ocean">{project.platform} • {project.duration}s • {project.contentType} • {project.status}</p>
        <p className="mt-3 text-slate-700"><strong>Hook:</strong> {project.hook}</p>
        <p className="mt-2 text-slate-700"><strong>Concept:</strong> {project.concept}</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <Mini title="Script" text={project.script} />
        <Mini title="Captions / Hashtags" text={`${project.tiktokCaption}\n${project.hashtags.join(" ")}`} />
        <Mini title="Prompts" text={`${project.backgroundPrompt}\n\n${project.characterPrompt}\n\n${project.animationPrompt}`} />
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <Mini title="Safety Notes" text={project.safetyNotes} />
        <Mini title="Scores" text={`Production difficulty: ${project.difficultyScore}/10\nViral potential: ${project.viralScore}/10\n${project.aiDisclosure}`} />
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft"><h2 className="mb-4 text-xl font-black text-ink">{title}</h2>{children}</section>;
}
function Mini({ title, text }: { title: string; text: string }) {
  return <div className="rounded-panel border border-slate-200 bg-white p-4"><h3 className="text-sm font-black uppercase text-slate-500">{title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{text}</p></div>;
}
function Input({ id, label, value, onChange, placeholder }: { id?: string; label: string; value?: string; onChange?: (value: string) => void; placeholder?: string }) {
  return <label className="grid gap-2 text-sm font-bold text-slate-600">{label}<input id={id} value={value} onChange={(event) => onChange?.(event.target.value)} placeholder={placeholder} className="rounded-panel border border-slate-200 px-3 py-3 text-ink" /></label>;
}
function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="grid gap-2 text-sm font-bold text-slate-600">{label}<select value={value} onChange={(event) => onChange(event.target.value)} className="rounded-panel border border-slate-200 px-3 py-3 text-ink">{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}
function Action({ label, onClick, variant = "primary" }: { label: string; onClick: () => void; variant?: "primary" | "muted" | "danger" }) {
  const style = variant === "danger" ? "bg-red-600 text-white" : variant === "muted" ? "bg-slate-100 text-slate-700" : "bg-ocean text-white";
  return <button onClick={onClick} className={`rounded-panel px-4 py-3 text-sm font-black ${style}`} type="button">{label}</button>;
}
function FileInput({ label, accept, multiple, onChange }: { label: string; accept: string; multiple?: boolean; onChange: (files: FileList | null) => void }) {
  return <label className="grid gap-2 text-sm font-bold text-slate-600">{label}<input type="file" accept={accept} multiple={multiple} onChange={(event) => onChange(event.target.files)} className="rounded-panel border border-slate-200 px-3 py-3" /></label>;
}
function Checklist({ title, items, value, onChange }: { title: string; items: string[]; value: Record<string, boolean>; onChange: (next: Record<string, boolean>) => void }) {
  return <div className="rounded-panel border border-slate-200 p-4"><h3 className="font-black text-ink">{title}</h3><div className="mt-3 grid gap-2 md:grid-cols-2">{items.map((item) => <label key={item} className="flex gap-2 text-sm font-bold text-slate-700"><input type="checkbox" checked={Boolean(value[item])} onChange={(event) => onChange({ ...value, [item]: event.target.checked })} />{item}</label>)}</div></div>;
}
function WarningList({ warnings }: { warnings: string[] }) {
  return <div className="mt-4 rounded-panel bg-amber-50 p-3 text-sm font-bold text-amber-900">{warnings.map((warning) => <p key={warning}>{warning}</p>)}</div>;
}

function drawPlaceholder(ctx: CanvasRenderingContext2D, label: string) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 1920);
  gradient.addColorStop(0, "#a7dcff");
  gradient.addColorStop(0.55, "#fff3b0");
  gradient.addColorStop(1, "#b6f0d1");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.fillStyle = "#202433";
  ctx.font = "800 54px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(label || "Upload or generate a background", 540, 930);
}
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, width: number, height: number) {
  const scale = Math.max(width / img.width, height / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
}
function drawCharacter(ctx: CanvasRenderingContext2D, character: CanvasCharacter, time: number) {
  const beat = Math.sin(time * Math.PI * 2);
  let x = character.x;
  let y = character.y;
  let rotation = 0;
  let alpha = 1;
  if (character.preset === "bounce" || character.preset === "jump") y -= Math.abs(beat) * 50;
  if (character.preset === "dance" || character.preset === "wiggle") x += beat * 48;
  if (character.preset === "spin") rotation = time * 2;
  if (character.preset === "blink") alpha = Math.sin(time * 8) > 0.9 ? 0.35 : 1;
  if (character.preset === "slide in") x -= Math.max(0, 1 - time) * 400;
  const w = character.image.width * character.scale;
  const h = character.image.height * character.scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.drawImage(character.image, -w / 2, -h / 2, w, h);
  if (character.preset === "mouth") {
    ctx.fillStyle = "rgba(40,24,32,0.8)";
    ctx.beginPath();
    ctx.ellipse(0, h * 0.15, Math.max(18, w * 0.08), Math.max(10, h * 0.035), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (character.preset === "clap") {
    ctx.strokeStyle = "#f7b32b";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-w * 0.25, -h * 0.05);
    ctx.lineTo(-w * (0.5 - Math.abs(beat) * 0.2), -h * 0.2);
    ctx.moveTo(w * 0.25, -h * 0.05);
    ctx.lineTo(w * (0.5 - Math.abs(beat) * 0.2), -h * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}
function drawCaption(ctx: CanvasRenderingContext2D, text: string, width: number, height: number) {
  if (!text) return;
  ctx.fillStyle = "rgba(16,21,32,0.72)";
  roundRect(ctx, 70, height - 220, width - 140, 120, 28);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "800 48px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(text.slice(0, 74), width / 2, height - 145);
}
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}
function updateCaption(id: string, patch: Partial<Caption>, setProject: React.Dispatch<React.SetStateAction<GeneratedVideo>>) {
  setProject((current) => ({ ...current, captions: current.captions.map((caption) => caption.id === id ? { ...caption, ...patch } : caption) }));
}
function styleCaption(text: string, style: string) {
  if (style.includes("viral")) return text.toUpperCase();
  if (style.includes("nursery")) return `♪ ${text} ♪`;
  return text;
}
function surpriseInput() {
  return { ...emptyGenerator, topic: sample(["bubble counting song", "tiny moon button", "lost rainbow wheel", "sleepy robot parade"]), platform: sample(["TikTok", "YouTube Shorts", "Instagram Reels"]), duration: sample(["15", "30", "60", "90"]), contentType: "random", characterType: "random", setting: "random", tone: sample(["funny", "cute", "energetic", "wholesome", "mysterious", "educational"]) };
}
function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
function sample<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
function makeId() {
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
function titleCase(value: string) {
  return value.replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
}
function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    return JSON.parse(localStorage.getItem(key) || "") as T;
  } catch {
    return fallback;
  }
}
function writeStorage<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}
function mergeProjects(newItems: GeneratedVideo[], existing: GeneratedVideo[]) {
  const map = new Map(existing.map((item) => [item.id, item]));
  newItems.forEach((item) => map.set(item.id, item));
  return Array.from(map.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
function downloadJson(data: unknown, filename: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
