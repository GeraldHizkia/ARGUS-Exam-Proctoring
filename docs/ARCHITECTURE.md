# Architecture (`docs/ARCHITECTURE.md`)

## 1. Container and Presentational Seam

All proctoring state and side effects live inside `src/proctor/` and are exposed through a typed contract:

- `ProctorSnapshot` (`src/proctor/types.ts`): read-only snapshot of `modelsReady`, `monitoring`, `overallStatus`, `stateLabel`, `headPose`, `headLabel`, `headAngleDeg`, `people`, `incidents`, `totalIncidents`, `criticalCount`, `confirmedDetections`, `soundOn`, `startedAt`, `studentName`, `invigilatorName`, `lastCapture`, and `error`.
- `ProctorActions` (`src/proctor/types.ts`): `start`, `stop`, `clear`, `restoreLastClear`, `toggleSound`, `initAudio`, `capture`, `exportExcel`, `exportPdf`, and session form handlers.

Because every Monitor component (`TopBar`, `VideoStage`, `Toolbar`, `Telemetry`, `AlertLog`, `MonitorView`) depends only on `{ snapshot, actions, videoRef, canvasRef }`, the landing page renders the exact same `MonitorView` components driven by `useSimulatedProctor()` (`src/simulated/SimulatedProctor.ts`) without importing TensorFlow.js or requesting camera permissions.

## 2. Frozen Core (`src/proctor/`)

The detection pipeline extracted verbatim from the baseline implementation lives in:
- `src/proctor/constants.ts`: thresholds (`HEAD_TURNING_THRESHOLD = 30000`, `HEAD_NORMAL_RESET_TIME = 3000`, `DETECTION_INTERVAL = 250`, `PROHIBITED_CLASSES`, `PERSON_MIN_CONFIDENCE = 0.70`, `PERSON_MIN_AREA = 15000`) and overlay style constants (`BASELINE_OVERLAY_STYLE`, `ARGUS_OVERLAY_STYLE`).
- `src/proctor/useProctor.ts`: TensorFlow.js + COCO-SSD + BlazeFace model loading, 250ms detection loop, audio buzzer, bounding-box overlay drawing, and photo capture.
- `src/proctor/exporters.ts`: `exportSessionToExcel`, `exportSessionToPDF`, `captureVideoFrame`, and `formatSessionTime`.

## 3. Read-Only Session Recorder (`src/session/`)

`useSessionRecorder(snapshot)` (`src/session/useSessionRecorder.ts`) is strictly a read-only observer on `ProctorSnapshot`. It never mutates core state or calls `actions`.

- Transitions from `monitoring: false -> true` create a `SessionRecord` in IndexedDB (`argus` database, `idb`).
- New alerts are deduplicated by `id`, `at`, and `message`, then persisted as `IncidentRecord` rows with `verdict: "needs-review"`.
- Clicking `Clear` in the live toolbar clears only the live view and counters; `useSessionRecorder` preserves previously recorded incidents in IndexedDB so evidence is not lost by an accidental click.
- Captures are downscaled to 320px-wide JPEG (`0.7` quality) before storage.
- Checkpoints flush every 5 seconds and on `visibilitychange` / `pagehide`. Any session left in `recording` status after a crash or reload is automatically recovered as `interrupted` on next load.

## 4. Gaze Constellation & Adaptive Governor (`src/gaze/`)

`GazeCanvas` renders a seeded procedural mesh of outlined triangles using batched Canvas 2D stroke paths per spectrum color (`DPR <= 2`). On `/monitor`, `AdaptiveFrameGovernor` (`src/gaze/engine/governor.ts`) caps ambient rendering at 24fps, measures draw duration per frame, degrades to 12fps if draw cost exceeds the threshold, and disables the canvas completely before detection inference can lose throughput.
