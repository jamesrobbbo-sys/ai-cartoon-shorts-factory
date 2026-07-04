# Infinite AI Cartoon Shorts Factory

A private local web app for generating, animating, exporting, reviewing, and revising safe fictional cartoon short-form videos.

The main app is a **Next.js / React / TypeScript / Tailwind CSS** project. A legacy standalone canvas prototype is also included in `index.html`, `styles.css`, and `app.js`, but the current product experience is the Next.js Factory Studio.

## What It Does

The app helps one user create original cartoon short video packages for TikTok, YouTube Shorts, and Instagram Reels.

It can locally generate:

- Original video concepts
- Hooks
- Scripts
- Scene-by-scene plans
- Timed captions
- Image prompts
- Animation prompts
- Character prompts
- TikTok captions
- Instagram captions
- YouTube Shorts titles
- Hashtags
- AI disclosure text
- Safety and originality notes

It also includes a 1080x1920 canvas studio for uploading backgrounds, transparent character PNGs, audio, placing characters, previewing animations, and exporting WebM videos.

## Safety Rules

The app is designed only for clearly fictional, cartoon, toy-like, non-realistic content.

- No realistic AI children
- No fake child influencer content
- No real child faces
- No real people
- No real school names
- No real locations
- No personal information
- No flirting, dating, or adult-directed child content
- No copyrighted characters
- No copied creator scripts, captions, videos, songs, thumbnails, or creator styles
- AI-generated fictional animation disclosure is included

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open:

```text
http://localhost:3000/factory
```

## Useful Commands

```bash
npm run dev        # Start local dev server
npm run build      # Build production app
npm run start      # Start production server after build
npm run typecheck  # Run TypeScript checks
```

## Features Currently Working

- Private Factory Studio at `/factory`
- Tabbed interface:
  - Generate
  - Studio
  - Captions
  - Characters
  - Assets
  - Review
  - Export
  - Settings
- Unlimited local video package generation
- Script generation and rewrite-style commands
- Scene prompt generation
- Timed caption generation and editing
- Caption validation
- Caption JSON export
- Character generator and local character library
- Asset manager metadata stored in localStorage
- 1080x1920 canvas animation studio
- Background image upload
- Transparent character PNG upload
- Audio upload
- Character drag positioning
- X/Y/scale controls
- Animation presets
- Slow camera zoom
- Preview and stop
- Browser WebM export using `canvas.captureStream()` and `MediaRecorder`
- Export checklist
- Review, approve, reject, and revise workflow
- Safety checklist
- Quality checklist and score
- Project save/load/duplicate/delete using localStorage

## Placeholder / Mock Areas

- AI generation is local deterministic/mock logic for V1. No external AI API is connected.
- Character and asset libraries store metadata in localStorage.
- Uploaded media files are not permanently stored in localStorage; after refresh, files may need to be reloaded.
- Export creates WebM in-browser. Convert to MP4 with CapCut, HandBrake, or FFmpeg if needed.
- No posting APIs are connected.
- No TikTok, YouTube, Instagram, Composio, trend scraping, revenue, or performance integrations are active yet.

## WebM to MP4

```bash
ffmpeg -i exported-video.webm -c:v libx264 -c:a aac final-video.mp4
```

## Environment Variables

No API keys are required for the current app.

`.env.example` is included for future integrations. Do not commit `.env` or secrets.

## Project Structure

```text
app/                  Next.js routes
components/           React components, including Factory Studio
lib/                  Shared types, safety logic, local JSON helpers
services/             Placeholder service modules for later integrations
public/assets/        Place owned/shareable assets here
public/demo-assets/   Empty placeholder folders for demo/local assets
data/                 Small checked-in placeholder JSON files; runtime db is ignored
```

## Local Data

The Next.js dashboard uses `data/db.json` at runtime. That file is ignored because it can contain local working data.

The Factory Studio uses browser localStorage keys:

- `factory-projects`
- `factory-characters`
- `factory-assets`

## Legacy Static Prototype

The original standalone HTML/CSS/JS canvas animation prototype remains available:

```text
index.html
styles.css
app.js
```

The recommended app entry point is:

```text
http://localhost:3000/factory
```
