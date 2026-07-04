import { requiredNegativePrompt } from "@/lib/safety";
import { scoreIdea } from "@/lib/scoring";
import type { CaptionPackage, Idea, Platform, Project, ScenePrompt, ScriptPackage } from "@/lib/types";

const safeStyle =
  "Colourful 3D toy-like cartoon, bright soft lighting, friendly, clearly fictional, non-realistic, safe for general audiences, vertical 9:16 short-form video.";

export function generateIdeas(project: Project, count = 10): Idea[] {
  const character = project.characterSelection || "Robo Buddy";
  return Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    const scores = scoreIdea(number);
    return {
      id: `idea-${project.id}-${number}`,
      title: `${character} and the ${project.topic} Surprise ${number}`,
      description: `A short ${project.contentType} where ${character} discovers a playful problem in ${project.setting || "a bright toy world"} and solves it with a catchy repeatable moment.`,
      hook: `Wait, why is the ${project.topic.toLowerCase()} doing that?`,
      mainCharacter: character,
      setting: project.setting || "A soft, colourful toy stage",
      targetPlatform: project.targetPlatform as Platform,
      targetDuration: project.targetDuration,
      whyItCouldPerformWell: "It opens with a clear visual question, uses repeatable motion, and ends with a loop-friendly payoff.",
      safetyNotes: "Uses fictional toy-like cartoon characters only. No real children, real schools, real locations, or copied creator material.",
      ...scores
    };
  });
}

export function generateScript(project: Project): ScriptPackage {
  const character = project.idea?.mainCharacter || project.characterSelection || "Robo Buddy";
  const topic = project.topic.toLowerCase();
  const setting = project.setting || "a bright toy stage";

  return {
    hooks: [
      `Hook A: ${character} hears a tiny sound from the ${topic}.`,
      `Hook B: Something silly is hiding in ${setting}.`,
      `Hook C: Can ${character} fix the ${topic} before the song ends?`
    ],
    script: [
      `0-3 sec: ${character} pops into frame and asks, "Did you hear that tiny ${topic} sound?"`,
      `3-10 sec: The scene reveals ${setting}. A bright object wiggles and starts a simple rhythm.`,
      `10-50 sec: ${character} follows the rhythm, repeats a catchy phrase, and invites the audience to count or move along.`,
      `50-70 sec: The payoff arrives: the ${topic} becomes part of a cheerful mini parade.`,
      "Final seconds: The first sound repeats so the short can loop naturally."
    ].join("\n"),
    scenes: [
      {
        timestamp: "0-3 sec",
        title: "Strong hook",
        dialogue: `${character}: "Did you hear that tiny ${topic} sound?"`,
        action: "Character bounces into frame and points toward a wiggling object.",
        camera: "Quick gentle push-in.",
        sound: "Tiny sparkle sound, soft drum tap."
      },
      {
        timestamp: "3-10 sec",
        title: "Setup",
        dialogue: `${character}: "Let's follow it together!"`,
        action: "Character takes three playful steps across the toy setting.",
        camera: "Slow side-to-side pan.",
        sound: "Simple nursery-rhyme beat begins."
      },
      {
        timestamp: "10-50 sec",
        title: "Main action",
        dialogue: "Short repeated lyric with counting, movement, or call-and-response.",
        action: "Character dances, blinks, and repeats a safe, original motion pattern.",
        camera: "Steady vertical framing with small zoom moments.",
        sound: "Loopable melody with soft toy percussion."
      },
      {
        timestamp: "50-70 sec",
        title: "Payoff",
        dialogue: `${character}: "We found the happy ${topic}!"`,
        action: "The scene reveals a bright parade or cheerful surprise.",
        camera: "Slow camera zoom.",
        sound: "Small celebratory chime."
      }
    ],
    captionTiming: "Captions appear in 2-4 second chunks at the bottom, with no more than one short line per beat.",
    loopableEnding: "End with the same tiny sound from the hook so the video can restart smoothly."
  };
}

export function generateScenePrompts(project: Project): ScenePrompt[] {
  const scenes = project.script?.scenes ?? generateScript(project).scenes;
  const character = project.idea?.mainCharacter || project.characterSelection || "Robo Buddy";

  return scenes.map((scene) => ({
    sceneTitle: scene.title,
    duration: scene.timestamp,
    imagePrompt: `${safeStyle} ${character} in ${project.setting || "a colourful toy world"}. Scene: ${scene.title}. ${scene.action}`,
    animationPrompt: `${scene.action} Use gentle bounce, wiggle, blink, mouth open/close, and simple toy-like timing. Keep the character fictional and non-realistic.`,
    negativePrompt: requiredNegativePrompt,
    cameraMovement: scene.camera,
    characterMovement: scene.action,
    styleConsistencyNotes: `Keep ${character}'s colours, proportions, voice, and catchphrase consistent. Do not make the character realistic or childlike.`,
    aspectRatio: "9:16",
    resolutionTarget: "1080x1920"
  }));
}

export function generateCaptions(project: Project): CaptionPackage {
  const character = project.idea?.mainCharacter || project.characterSelection || "Robo Buddy";
  const topicTag = project.topic.replace(/[^a-z0-9]+/gi, "").toLowerCase() || "cartoonshorts";
  return {
    tiktokCaption: `${character} found a tiny ${project.topic} surprise. AI-generated fictional cartoon.`,
    instagramCaption: `A bright toy-like cartoon moment with ${character}. Created as fictional AI animation.`,
    youtubeTitle: `${character} and the ${project.topic} Surprise #Shorts`,
    youtubeDescription:
      "AI-generated fictional cartoon animation for general audiences. No real children, real schools, real locations, or copied creator material are shown.",
    hashtags: {
      broad: ["#cartoon", "#animation", "#shorts"],
      niche: [`#${topicTag}`, "#toycartoon"],
      trend: ["#originalshort", "#familyfriendly"],
      character: [`#${character.replace(/[^a-z0-9]+/gi, "")}`],
      platformSpecific: project.targetPlatform === "TikTok" ? ["#tiktokcartoon"] : project.targetPlatform === "Instagram Reels" ? ["#reels"] : ["#youtubeshorts"]
    },
    aiDisclosure: "AI-generated fictional cartoon animation. No real children, schools, or locations are depicted.",
    pinnedComment: `Which safe cartoon adventure should ${character} try next?`,
    callToAction: "Follow for more original fictional cartoon shorts."
  };
}
