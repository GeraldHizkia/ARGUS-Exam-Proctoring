# Argus | AI Exam Proctoring

Argus is an in-browser AI exam proctoring web application that watches for prohibited devices, prolonged head turns, and extra faces locally on the examinee's machine, then hands timestamped evidence and downscaled capture frames to a human reviewer.

## Views

| Surface | Route | Preview |
|---|---|---|
| Landing (Void) | `/` | [landing-1440-hero.png](docs/screens/p6/landing-1440-hero.png) |
| Live Monitor (Instrument) | `/monitor` | [monitor-1366-active.png](docs/screens/p4/monitor-1366-active.png) |
| Session History & Report | `/history`, `/history/[sessionId]` | [report-1440.png](docs/screens/p5/report-1440.png) |

## Features

- **On-device inference:** TensorFlow.js (`@tensorflow-models/coco-ssd` + `@tensorflow-models/blazeface`) runs locally in the browser; video frames never leave the device.
- **Calm state-light monitor:** Stage halo, viewfinder brackets, head-pose arc gauge, tabular telemetry numerals, and severity glyphs signal state without blocking alerts.
- **Human-in-the-loop review:** Every flag defaults to `Needs review`, supports `Cleared` / `Confirmed` verdicts and auto-saving reviewer notes, and preserves raw alert strings.
- **Interactive session timeline:** Triangle severity markers cluster by proximity, support keyboard Left/Right navigation, and jump directly to incident rows.
- **Zero-regression core:** Detection thresholds, audio buzzer, photo capture, and Excel (`xlsx`) / PDF (`jspdf`) exporters sit in `src/proctor/` unchanged and parity-verified.
- **Adaptive Gaze Constellation:** Canvas 2D triangular face-mesh with cursor tracking, scroll/hover morph targets, and a self-throttling frame governor (`24fps -> 12fps -> off`).

## Privacy by Design

- Zero network requests carry video frames or telemetry during a monitoring session (`tests/e2e/parity.spec.ts`).
- Session summaries, incidents, reviewer notes, and 320px JPEG capture thumbnails live locally in IndexedDB (`argus` database) with a one-click `Clear all history` control.
- Note: Initial model weights load from TensorFlow CDNs (`storage.googleapis.com`, `tfhub.dev`) unless cached by the browser.

## Architecture

```mermaid
flowchart LR
  Cam[Webcam Stream] --> Det[Detectors: COCO-SSD & BlazeFace]
  Det --> Engine[Proctor Core: Thresholds & Alert Engine]
  Engine -->|ProctorSnapshot| UI[Monitor Instrument UI]
  Engine -->|Read-only Observer| Rec[useSessionRecorder]
  Rec --> IDB[(IndexedDB: argus)]
  IDB --> Hist[/history & /history/sessionId/]
  Hist --> Exp[Excel & PDF Exporters]
  Engine --> Exp
```

## Setup & Scripts

```bash
npm install --legacy-peer-deps
npm run dev          # http://localhost:3000
npm run build        # Production Next.js build
npx tsc --noEmit     # TypeScript check
node --test tests/unit/*.test.mjs
npx playwright test  # E2E parity, history, and a11y suite
```

## Folder Map

```text
app/
  page.tsx                       # Void landing page (/)
  monitor/page.tsx               # Live monitoring instrument (/monitor)
  history/page.tsx               # Saved sessions list (/history)
  history/[sessionId]/page.tsx   # Session timeline & verdict report
  design-kit/page.tsx            # Dev-only component gallery
  opengraph-image.tsx            # Static OG image
src/
  lib/brand.ts                   # Placeholder brand name ("Argus") & canonical copy
  styles/tokens.css              # Design tokens, halos, and reduced-motion rules
  proctor/                       # Frozen core (constants, exporters, types, useProctor)
  session/                       # IndexedDB schema, repository, and read-only recorder
  ui/                            # Presentational primitives
  gaze/                          # Gaze Constellation Canvas engine + AdaptiveFrameGovernor
  features/                      # landing/, monitor/, history/
  simulated/SimulatedProctor.ts  # Scripted 24s snapshot source for landing demo
docs/                            # RECON, DECISIONS, ARCHITECTURE, ETHICS, EVALUATION, FINAL_REPORT
tests/                           # unit/, golden/, e2e/
```
