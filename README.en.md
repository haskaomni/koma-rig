<div align="center">

# KomaRig

**AI-Powered 2D Character Layer Decomposition, Real-Time Rigging & Physics Workbench**<br />
*AI 2D 插画自动拆件与实时绑骨工作台*

[简体中文](./README.md) · **English** · [日本語](./README.ja.md)

[![Live Demo](https://img.shields.io/badge/Live_Demo-koma.vibeshell.ai-F38020?logo=cloudflare&logoColor=white)](https://koma.vibeshell.ai)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini](https://img.shields.io/badge/Model-Gemini_Nano_Banana_3-4285F4?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E.svg)](./LICENSE)

**Live Demo**: [https://koma.vibeshell.ai](https://koma.vibeshell.ai) | **Demo Video**: [Watch the “Rose Gothic Girl” full-range motion demo (MP4)](https://file.vibeshell.ai/f/permanent/2wgS0a7.mp4) | **Sister Project**: [Mawari · 360° 3D Character Studio](https://mawari.vibeshell.ai/?from=koma&slot=readme)

<br />

![KomaRig Main Studio](./docs/screenshots/hero-studio.png)

</div>

---

## Introduction

**KomaRig** (named after *koma* (コマ), a Japanese animation term, and *rigging*) is an open-source web workbench for anime illustration and virtual avatar creators.

Upload a static 2D character illustration—or generate a character with a transparent background directly from a prompt—and KomaRig uses **Gemini Nano Banana 3** to automatically create pixel-aligned RGBA layers (hair, twin tails, face base, sclerae/pupils, closed-eye and mouth-shape variants, eyebrows, body, and more). It then animates them in the browser with real-time mesh deformation and a spring physics engine, and exports a structured rigged asset package with one click.

> **Try it without an API key**: KomaRig includes the **“Gothic Twin-Tail Girl”** sample model with 12 transparent RGBA layers precisely separated by Nano Banana 3, plus a local contour-based quick decomposition engine. Open the app to try three-axis head tracking, twin-tail spring physics, expression/mouth-shape variants, and mesh anchor calibration right away.

---

## VibeShell Character Suite

One 2D portrait + one [VibeShell API Key](https://vibeshell.ai/relay/) with a shared balance powers both open-source studios:

| Project | Focus | Core Capabilities | Links |
| :--- | :--- | :--- | :--- |
| **KomaRig** (this repo) | 2D Living Avatar | AI layer decomposition, real-time Live2D-style rigging, physics & Galgame chat | [koma.vibeshell.ai](https://koma.vibeshell.ai) |
| **Mawari** | 360° 3D Figurine Vault | 360° turntable figurine generator, acrylic showcase & offline standalone HTML export | [GitHub](https://github.com/haskaomni/mawari) · [mawari.vibeshell.ai](https://mawari.vibeshell.ai/?from=koma&slot=readme) |

---

## Key Features

* **AI Character Generation & Intelligent Decomposition**
  * Upload character illustrations locally, drag and drop them, paste them from the clipboard (`Ctrl+V` / `⌘V`), or generate characters with transparent backgrounds directly from prompts.
  * Three decomposition modes:
    1. **Native multi-layer decomposition with Nano Banana 3** (recommended, fast): automatically separates back hair, body, face, front bangs, and closed-eye/open-mouth variants.
    2. **Precise part-by-part decomposition with Nano Banana 3** (high precision, 11 layers): maintains 1:1 pixel alignment and automatically reconstructs occluded areas.
    3. **Local contour-based quick decomposition** (no API key required): quickly detects the character silhouette and neck position entirely in the frontend, then applies basic physics-based swaying.
* **Real-Time 2.5D Mesh Deformation & Physics Stage**
  * Three-axis head rotation (`AngleX / AngleY / AngleZ`), gaze tracking, automatic blinking, natural breathing, mouse-drag following, and click-to-jump bounce.
  * Spring physics engine (twin-tail/long-hair inertia, gentle breeze, torso balance, and swaying).
  * Built-in expression presets including **Normal / Tsundere / Shy / Blink / Surprised / Good Night**, and motion presets including **Nod / Head Tilt / Talk / Breeze / Jump**.
  * Switch between four professional canvas backgrounds with one click: **Warm Paper**, **Transparent Checkerboard**, **OBS Green Screen**, and **Ink-Dark Stage**.
* **Visual Anchor Calibration & Layer Management**
  * Displays each part’s deformation mesh (mesh wireframe) in real time and highlights the corresponding mesh when hovering over a layer.
  * Interactively drag and calibrate the eyes, head center, mouth, neck pivot, left/right hair roots, and chest physics points.
  * Toggle individual part visibility, inspect depth/layer order, and use AI to redraw and repair individual parts.
* **Local History & Standard Asset Package Import/Export**
  * Persistent browser history using IndexedDB. Uploaded source images and decomposed/imported characters are saved automatically and **restored after a page refresh**, with one-click switching, search, inline renaming, and deletion.
  * Export a single character as a `.zip` asset package (`rig.model.json` + `source.png` + all transparent RGBA PNG parts), or **export all history as a backup** (`komarig_history_*.zip`) with one click.
  * Import `.zip` asset packages or bulk history backups via the **Import** button in the header or by dragging and dropping them into the app; imported characters are added to history automatically.

---

## UI Preview & Demo Video

> **Demo video (994×1080 · 30 fps · 11.9 seconds)**: [Watch the “Rose Gothic Girl” demonstrate full-range three-axis motion, combined expressions, jumping, and hair physics](https://file.vibeshell.ai/f/permanent/2wgS0a7.mp4)

<table>
  <tr>
    <td width="50%">
      <img src="./docs/screenshots/mesh-calibration.png" alt="Mesh deformation and anchor calibration" />
      <p align="center"><b>Real-time mesh deformation and visual anchor calibration</b></p>
    </td>
    <td width="50%">
      <img src="./docs/screenshots/ink-stage.png" alt="Ink-dark stage and expression presets" />
      <p align="center"><b>Ink-dark stage background · Shy expression and parameter inspector</b></p>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <img src="./docs/screenshots/ai-creator.png" alt="AI character generation and decomposition workshop" />
      <p align="center"><b>AI character generation and three-mode automatic decomposition workshop</b></p>
    </td>
  </tr>
</table>

---

## Quick Start

### Requirements

* Node.js `>= 20`
* npm `>= 10`

### 1. Clone the Repository and Install Dependencies

```bash
git clone https://github.com/haskaomni/koma-rig.git
cd koma-rig
npm install
```

### 2. Configure Environment Variables (Optional)

You can enter your key in the **API Settings** dialog in the upper-right corner of the web app, or configure it centrally on the server using `.env`:

```bash
cp .env.example .env
```

Edit `.env` as needed:

```env
# Provider: relay (VibeShell / an OpenAI-compatible relay) or google (official Google Gemini API)
API_PROVIDER=relay

# Option 1: VibeShell (default, OpenAI-compatible relay)
API_BASE_URL=https://vibeshell.ai/v1
RELAY_API_KEY=your_vibeshell_api_key

# Option 2: Official Google Gemini API (https://aistudio.google.com/apikey)
GEMINI_API_KEY=your_gemini_api_key

# Optional: custom image and vision model IDs
IMAGE_MODEL=
# If the vision model call (anchor detection) fails, it automatically falls back to
# deepseek/deepseek-v4.1-flash-1017. Decomposition continues even if you specify
# a model ID unsupported by the relay (such as certain google/... text models).
VISION_MODEL=

# Server port (Vite proxies to 3001 by default in development; production uses PORT)
PORT=3001

# Upstream concurrency protection: relays limit simultaneous image tasks and return 429 when exceeded
# Maximum simultaneous upstream image requests (hard limit: 2; can only be lowered)
UPSTREAM_MAX_CONCURRENCY=2
# Maximum retry attempts for 429 / 5xx responses or transient network errors
UPSTREAM_MAX_ATTEMPTS=5
# Retry backoff base in milliseconds (doubles each attempt + jitter, capped at 30s per attempt)
UPSTREAM_RETRY_BASE_MS=2000
```

### 3. Start the Development Server

```bash
npm run dev
```

Open the frontend development URL (default: `http://localhost:5173`). The backend API runs at `http://localhost:3001`.

### 4. Build and Run in Production (Node.js)

```bash
npm run build
npm start
```

In production, Express serves the static files in `dist/` and mounts the `/api/*` endpoints. Specify a port with `--port 9000` or the `PORT` environment variable.

> During decomposition, multiple image tasks are sent to the relay simultaneously. Upstream services usually limit concurrency (returning 429 / `concurrency limit` when exceeded),
> so the server uses a semaphore to keep **no more than 2 requests in flight** (`UPSTREAM_MAX_CONCURRENCY`, hard limit: 2)
> and automatically retries 429 / 5xx responses and transient network errors with exponential backoff. If an individual layer fails, only that layer is skipped; the rest of the decomposition continues.

### 5. Deploy to Cloudflare Workers with One Command

The project includes a **Cloudflare Workers + Static Assets** adapter ([`worker/index.ts`](./worker/index.ts) + [`wrangler.jsonc`](./wrangler.jsonc)):
* Static assets and preset models are served directly by Cloudflare’s edge CDN, with no cold starts or Worker invocation charges;
* `/api/*` endpoints (including SSE streaming from `/api/decompose`) run on Workers and reuse the core logic in `server/nanoBanana.ts`;
* **BYOK (Bring Your Own Key)** is the default: users enter their own keys in **API Settings** in the upper-right corner, so no shared key needs to be exposed on the server.

```bash
# Log in to Cloudflare (or set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID)
npx wrangler login

# Build the frontend and deploy to Cloudflare Workers
npm run deploy:cf

# (Optional) Configure a default server-side key:
npx wrangler secret put RELAY_API_KEY
# Or
npx wrangler secret put GEMINI_API_KEY
```

---

## Asset Package Import/Export Format

Click **Export** in the upper-right corner to generate a `<character_name>_parts.zip` archive. Click **Import** or drag and drop a `.zip` file into the history drawer to restore it exactly (bulk history backup packages named `komarig_history_*.zip` are also supported):

```text
<avatar_name>_parts.zip
├── rig.model.json          # KomaRig rig descriptor (schema: komarig/v1)
├── source.png              # Original character illustration with a transparent background
└── parts/
    ├── 14_twin_tail_l.png  # Transparent RGBA part layers numbered and sorted by zIndex
    ├── 15_twin_tail_r.png
    ├── 25_body.png
    ├── 40_head_base.png
    └── ...
```

`rig.model.json` contains the canvas dimensions, facial and physics anchor coordinates (`landmarks`), and metadata for each part, including `zIndex`, `depth`, `pivot`, `followHead`, `physicsWeight`, `meshCols`, and `meshRows`, making it easy to integrate with other 2D rendering pipelines or use in further development.

> **Compatible with an external player**: Drag an exported `komarig/v1` asset package (or a layered directory from `public/presets/`) directly into the open-source WebGL2 player [LivLiv Player](https://github.com/livliv-dev/player) via its [online import page](https://livliv-dev.github.io/player/example/import.html) (`@livliv-dev/player/import`, Apache-2.0). Play the character, synchronize lip movement with audio/text, use MediaPipe face tracking and interactive face adjustment, or export a standard `.livliv` file.

---

## Project Structure

```text
koma-rig/
├── docs/screenshots/          # Screenshots used in the README
├── public/presets/gothic/     # Built-in “Gothic Twin-Tail Girl”: 12 layers precisely pre-separated with Nano Banana 3
├── public/presets/cyber/      # Built-in “Cyber Silver-Haired Girl”: 10 precisely pre-separated layers
├── public/presets/rose/       # Built-in “Rose Gothic Girl”: 12 precisely pre-separated layers (README demo character)
├── server/
│   ├── index.ts               # Node.js Express API server (local development and self-hosting)
│   └── nanoBanana.ts          # Adapter for the official Gemini SDK and VibeShell / OpenAI-compatible relays
├── worker/
│   └── index.ts               # Cloudflare Workers edge API entry point (including SSE streaming decomposition)
├── wrangler.jsonc             # Cloudflare Workers + Static Assets deployment configuration
├── src/
│   ├── components/
│   │   ├── Live2DStage.tsx    # Interactive WebGL rigging stage and drag-based anchor calibration
│   │   ├── PartsLayerRail.tsx # Left-side part layer stack (visibility, highlighting, per-part redraw)
│   │   ├── ParamSidebar.tsx   # Right-side rig/expression/physics parameter inspector
│   │   ├── HistoryDrawer.tsx  # Local history drawer and bulk import/export management
│   │   ├── CreatorModal.tsx   # AI illustration generation and three-mode decomposition wizard
│   │   └── ApiSettingsModal.tsx # Multi-provider API configuration and connectivity test dialog
│   ├── engine/
│   │   ├── live2dRenderer.ts  # Real-time 2.5D WebGL subdivided-mesh deformation renderer
│   │   ├── physics.ts         # Hair/torso spring physics and breathing/blinking animation
│   │   ├── localDecomposer.ts # Local contour-based quick decomposition engine (no API key required)
│   │   ├── presets.ts         # Expression, motion, and prompt presets
│   │   ├── defaultPreset.ts   # Built-in preset character registration and default demo model
│   │   └── rosePreset.ts      # “Rose Gothic Girl” 12-layer model, anchors, and physics parameters
│   ├── services/
│   │   ├── api.ts             # Frontend API client and local multi-provider configuration management
│   │   └── historyStorage.ts  # IndexedDB persistence for character history and uploaded source images
│   ├── types/rig.ts           # Core type definitions
│   └── utils/
│       ├── rigArchive.ts      # Single-character and history-backup ZIP/JSON importer/exporter
│       └── exporter.ts        # Compatibility export entry point
├── .env.example
├── index.html
├── package.json
└── vite.config.ts
```

---

## Tech Stack

* **Frontend**: React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · Lucide Icons · JSZip
* **Rendering & Physics**: HTML5 Canvas 2D triangulated-mesh deformation + spring-damper physics engine
* **Backend**: Express 5 · Server-Sent Events (SSE) · `@google/genai`

---

## License & Disclaimer

* This project is open source under the [MIT License](./LICENSE).
* *Live2D* is a registered trademark of Live2D Inc. KomaRig is an independent, open-source 2D decomposition and Live2D-like real-time rigging workbench and is not affiliated with Live2D Inc.
