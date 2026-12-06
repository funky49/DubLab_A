# DubLab — Architecture

How the app works today (`v0.7.0` on `main`). Companion product plan: [PROJECT_PLAN.md](./PROJECT_PLAN.md).

Live: https://funky49.github.io/DubLab_A/

---

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19 + TypeScript |
| Bundler | Vite 6 (`@vitejs/plugin-react`) |
| Audio | Web Audio API (`DubSirenEngine`) — no third-party audio libs |
| Offline | Custom service worker (`public/sw.js`) + Web App Manifest |
| Lint | `oxlint` |
| Verify | Headless Playwright script (`scripts/verify-v7.mjs`) |
| Deploy | GitHub Actions → GitHub Pages |

**Runtime dependencies:** `react`, `react-dom` only. Everything else is browser APIs + Vite tooling.

---

## Folder structure

```
DubLab_A/
├── index.html                 # App shell; manifest / icon links
├── package.json               # scripts: dev, build, preview, lint, typecheck
├── vite.config.ts             # base = /DubLab_A/ when GITHUB_PAGES=true, else /
├── .github/workflows/static.yml
├── scripts/verify-v7.mjs      # Pixel-viewport smoke checks
├── public/
│   ├── sw.js                  # Cache-first offline SW (scope-aware)
│   ├── manifest.webmanifest
│   ├── icons/dublab-icon.svg
│   └── docs/breadboard-curriculum.md
└── src/
    ├── main.tsx               # React root + SW registration (BASE_URL-aware)
    ├── App.tsx                # Tabs, Play/Build wiring, params ↔ engine
    ├── styles.css
    ├── led.ts                 # +5 V LED current / burnt / brightness
    ├── audio/
    │   ├── DubSirenEngine.ts  # Graph: VCO, LFO→freq, gate, echo, HPF/LPF, analyser
    │   ├── types.ts           # SirenParams, capabilities, ranges
    │   └── modes.ts           # SIREN / RISE / FALL / YELP LFO presets
    ├── progress/
    │   ├── parts.ts           # Part defs, tiers, deriveCapabilities()
    │   ├── store.ts           # localStorage progress + view mode
    │   └── quiz.ts            # Unlock quizzes
    ├── curriculum/
    │   └── data.ts            # BOM / wiring / breadboard blocks for Build UI
    └── components/
        ├── TopVisualizer.tsx  # WAVE / BARS / SPEC (AnalyserNode tap)
        ├── SignalFlow.tsx     # Live chip path
        ├── BuildMode.tsx      # Place parts + quiz entry
        ├── CurriculumView.tsx # Breadboard curriculum panels
        ├── BreadboardLayout.tsx
        ├── SchematicView.tsx  # Symbol diagram (+5 V rail)
        ├── QuizPanel.tsx
        └── Knob.tsx
```

---

## Core data / audio / UI flow

```
┌─────────────┐   place / quiz    ┌──────────────────┐
│  Build tab  │ ───────────────► │ progress/store    │
│ BuildMode   │                  │ localStorage      │
└─────────────┘                  │ dublab.progress.v1│
                                 └────────┬─────────┘
                                          │ placedParts
                                          ▼
                                 deriveCapabilities()
                                          │
┌─────────────┐   knobs/trigger   ┌───────▼──────────┐
│  Play tab   │ ───────────────► │ DubSirenEngine    │
│ views + UI  │                  │ Web Audio graph   │
└──────┬──────┘                  └───────┬───────────┘
       │                                 │
       │  analyser (dead-end tap)        ├──► destination (speakers)
       ▼                                 │
 TopVisualizer ◄─────────────────────────┘
 WAVE / BARS / SPEC
```

### Progress model

- **Tiers 0–3** unlock via Build check and/or quiz; **Tier 4 (PT2399)** is a locked stub (`lockedReason` only).
- Parts have `tier`, `kind`, `needs`, `enables`. Placing/removing respects dependencies.
- Default board: Audio 555 + Pitch + Trigger + Volume.
- Caps fed to the engine: `{ lfo, opamp, lpf, hpf, echo }` from placed parts only — Play sound ignores locked/unplaced features.

### Audio graph (teaching model)

Approximate signal path inside `DubSirenEngine`:

1. **LFO** → depth gain → **VCO.frequency** (pin-5 CV metaphor)
2. **VCO** → soft-clip shaper → **gate**
3. Dry + optional **DelayNode echo** (PT2399 stand-in) → **HPF** → **LPF** → volume → limiter → master
4. Master → `destination` **and** parallel **AnalyserNode** (dead-end tap; SoundSeer pattern — not in series)

Gesture rule: `unlockSync()` creates/resumes `AudioContext` inside the user gesture (mobile Chrome).

### Play views

Cycled button, persisted as `dublab.view.v1`:

| View | Shows |
| --- | --- |
| Circuit | Signal-flow animation |
| Knobs | Control panel |
| Both | Flow + knobs |
| Schematic | Growing electronics diagram (+5 V, pins, formulas, LED) |

### Persistence keys

| Key | Contents |
| --- | --- |
| `dublab.progress.v1` | Unlocks, placed parts, quizzes, LED ohms/source |
| `dublab.view.v1` | Circuit / Knobs / Both / Schematic |
| `dublab.viz.v1` | WAVE / BARS / SPEC |
| `dublab.schem.zoom.v1` | Schematic zoom |

### LED

`led.ts`: `VOUT = 5`, `LED_VF = 2.0`, resistor options `100 / 330 / 470 / 1000 Ω` (default 470). No series R → burnt. Brightness written to CSS `--led-b` for circuit/schematic glow.

---

## APIs and external dependencies

| Dependency | Role |
| --- | --- |
| Web Audio API | Synthesis, delay, filters, analyser |
| Canvas 2D | Top visualizer |
| Service Worker + Cache API | Offline shell + curriculum doc |
| `localStorage` | Progress / view / viz / zoom |
| GitHub Pages | Static hosting of `dist/` |

No backend, no analytics SDK, no npm audio packages. Curriculum markdown is a static asset under `public/docs/`.

External **references** (docs / pedagogy only, not runtime): BeniDub DS01e UX, Instructables 555 builds, sound-system.fr NJD tutorial, sibling apps BassLab / SoundSeer for visualizer language.

---

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173/  (Vite host: true)
```

Production-like preview (local `base` stays `/`):

```bash
npm run build
npm run preview      # http://127.0.0.1:4173/
```

Other scripts: `npm run typecheck`, `npm run lint`, `node scripts/verify-v7.mjs` (headless Pixel 412×915 @ DPR 2.625).

---

## GitHub Pages deploy

| Item | Value |
| --- | --- |
| URL | https://funky49.github.io/DubLab_A/ |
| Project base | `/DubLab_A/` |
| Trigger | Push to `main` (and `workflow_dispatch`) |
| Workflow | `.github/workflows/static.yml` |

### How `base` works

`vite.config.ts`:

```ts
const base = process.env.GITHUB_PAGES === 'true' ? '/DubLab_A/' : '/';
```

- **CI / Pages:** `GITHUB_PAGES=true npm run build` → assets under `/DubLab_A/assets/…`
- **Local build/preview:** `base` remains `/` so preview is not nested under a fake project path

Service worker registration, manifest `start_url`/`scope` (`./`), and curriculum links are **scope / `import.meta.env.BASE_URL` aware** so they work under the Pages subdirectory.

### Workflow outline

1. Checkout + Node LTS + `npm ci`
2. `GITHUB_PAGES=true npm run build`
3. Upload `dist/` as Pages artifact
4. `actions/deploy-pages` to the `github-pages` environment

Pages source for the repo is **GitHub Actions** (not “Deploy from a branch” of raw sources). That avoids serving unbuilt `index.html` that points at `/src/main.tsx`.
