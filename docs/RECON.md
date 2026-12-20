# Phase 0 Reconnaissance (`docs/RECON.md`)

Date: 2026-12-16
Branch: `redesign/argus`

## 1. Repository & Stack Inventory

- **Framework:** Next.js `16.1.6` (App Router, Turbopack)
- **React:** `^19` (`react-dom: ^19`)
- **TypeScript:** `^5` (`strict: true`, `tsconfig.json` `@/* -> ./*`); `next.config.mjs` sets `typescript.ignoreBuildErrors: true` and `images.unoptimized: true`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss: ^4.1.9`, `tailwindcss: ^4.1.9`, `@import "tailwindcss";` in `app/globals.css`). Unused legacy `styles/globals.css` exists.
- **Package Manager:** `npm` (`package-lock.json` present alongside `pnpm-lock.yaml`). Installing packages requires `--legacy-peer-deps` because `@tensorflow-models/blazeface@0.0.7` declares `peer @tensorflow/tfjs-converter@"^3.1.0"` while `@tensorflow/tfjs` is `4.22.0`.
- **Scripts (`package.json`):** `dev`, `build`, `start`, `lint` (`eslint .`, though `eslint` is not installed in `node_modules/.bin`), `backend`, `backend-quick`.
- **Build & Typecheck Baseline:**
  - `npx tsc --noEmit`: passes (exit 0)
  - `npm run build` with `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1`: passes; routes `/` (Static), `/_not-found` (Static), `/api/detect` (Dynamic).
  - Baseline `.next/static/chunks`: 29 files, 4,210,863 bytes total.
- **Unused / Legacy Files:**
  - `app/api/detect/route.ts` (simulated random detection endpoint, never called by `app/page.tsx`)
  - `scripts/*.py` and `yolov8x.pt` (136.9 MB Python backend files, unused by Next.js client)
  - `components/ui/*` (shadcn/ui primitives, currently unused by `app/page.tsx`)
  - `@vercel/analytics` in `app/layout.tsx` (third-party analytics script; conflicts with P3 offline-private directive)

## 2. Model Assets & Offline Behavior (P6 Check)

- `app/page.tsx` lines 91–126 dynamically imports `@tensorflow/tfjs`, `@tensorflow-models/coco-ssd` (`mobilenet_v2`), and `@tensorflow-models/blazeface`.
- Inspection of `node_modules/@tensorflow-models/coco-ssd/dist/index.js:59` shows default `BASE_PATH = 'https://storage.googleapis.com/tfjs-models/savedmodel/'`.
- Inspection of `node_modules/@tensorflow-models/blazeface/dist/index.js:56` shows default `BLAZEFACE_MODEL_URL = 'https://tfhub.dev/tensorflow/tfjs-model/blazeface/1/default/1/model.json?tfjs-format=file'`.
- **Truth in UI (P6):** Video frames and detection inference run 100% locally in the browser and never leave the device. However, model weights are downloaded from TensorFlow CDN (`storage.googleapis.com` and `tfhub.dev`) on initial load unless cached by the browser. During an active monitoring session (after models load), zero non-same-origin requests are made (F-21).

## 3. Monitoring Page Map (`app/page.tsx`, lines 1–1090)

- **Constants (lines 7–25):**
  - `HEAD_TURNING_THRESHOLD = 30000` (30s)
  - `HEAD_NORMAL_RESET_TIME = 3000` (3s)
  - `DETECTION_INTERVAL = 250` (4 Hz loop)
  - `PROHIBITED_CLASSES`: `cell phone` (0.15, `MOBILE PHONE`), `remote` (0.20, `MOBILE PHONE`), `laptop` (0.50, `LAPTOP`), `keyboard` (0.55, `KEYBOARD`), `book` (0.50, `BOOK / CHEAT SHEET`), `mouse` (0.50, `ELECTRONIC DEVICE`).
  - `PERSON_MIN_CONFIDENCE = 0.70`, `PERSON_MIN_AREA = 15000`.
- **Refs & State (lines 51–89):**
  - `videoRef`, `canvasRef`, `audioCtxRef`, `cocoModelRef`, `faceModelRef`, `trackedItemsRef`, `suspiciousHeadStartRef`, `headTimerRef`, `headNormalStartRef`, `lastBuzzerRef`, `personCountHistoryRef`, `noFaceCountRef`, `allAlertsRef`.
  - States: `isMonitoring`, `modelLoaded`, `modelLoadingStatus`, `confirmedDetections`, `headPose`, `alerts`, `totalIncidents`, `criticalAlerts`, `peopleCount`, `overallStatus` (`"normal" | "suspicious" | "cheating"`), `sessionStart`, `showSessionForm`, `studentName`, `invigilatorName`, `formStudentName`, `formInvigilatorName`, `formError`.
- **Audio (lines 129–164):** `initAudio` creates `AudioContext`; `playBuzzer` plays 3 square-wave tones (1200, 1400, 1600 Hz, 250ms spacing) with a 2000ms cooldown.
- **Alert Generation (lines 167–179):** `addAlert` prepends newest first to `alerts` (capped at 30 visible rows: `[alert, ...prev.slice(0, 29)]`) and `allAlertsRef.current` (uncapped for exports). Increments `totalIncidents` and `criticalAlerts`.
  - `multiple_people`: `"WARNING: ${medianPersonCount} people detected in exam area"` (`severity: "critical"`)
  - `object`: `"PROHIBITED: ${config.label} detected (${(pred.score * 100).toFixed(0)}% confidence)"` (`severity: "critical"`)
  - `head_turning`: `"SUSPICIOUS: Head turned ${...} for 30+ seconds"` (`severity: "critical"`)
- **Head Pose (lines 283–397):** BlazeFace `prob >= 0.70`; angle `(nose[0] - eyeCenterX) / eyeDistance * 90`. Threshold `|angle| > 12` triggers `turning_left` / `turning_right`. `noFaceCountRef > 10` clears `headPose` to `null`.
- **Overlay Drawing (lines 400–430):** `canvasRef` sized to `video.videoWidth || 640` x `video.videoHeight || 480`; `<video>` uses `object-cover` with **no horizontal mirror**.
- **Session Start Flow (lines 457–487):** `Start Monitoring` opens `showSessionForm` modal requiring `studentName` and `invigilatorName` (Enter key submits, Cancel closes). On submit, requests `navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "environment" } })`, sets `sessionStart(new Date())`, resets `allAlertsRef.current = []`, sets `isMonitoring(true)`, calls `initAudio()`.
- **Header Chips (lines 725–772):**
  - Model status chip (`modelLoadingStatus`)
  - Overall status chip (`NORMAL` / `SUSPICIOUS` / `CHEATING DETECTED`)
  - `studentName` chip & `invigilatorName` chip (Note: these explain the `HGG` and `SJAHD` chips referenced in `DESIGN.md` / `orchestrator.md`)
  - `sessionStart` chip (`Session started ${sessionStart.toLocaleTimeString()}`)
  - `Export Excel` and `Download PDF` buttons
- **Toolbar (lines 864–919):** `Start/Stop Monitoring`, `Clear`, `Sound` (`initAudio`), `Excel`, `PDF`.
- **Additional Parity Items (F-25 to F-28):**
  - **F-25:** Start Exam Session modal (`studentName`, `invigilatorName`, validation, Enter key submit, Cancel).
  - **F-26:** Student Name & Invigilator Name header chips (dynamic; renders exact values entered, e.g. `HGG` / `SJAHD`).
  - **F-27:** Head-turning countdown (`Xs / 30s`, progress bar, `ALERT IMMINENT` > 80%) inside Head HUD.
  - **F-28:** Prohibited Items Detected banner below video/sidebar when `confirmedDetections.length > 0`.
