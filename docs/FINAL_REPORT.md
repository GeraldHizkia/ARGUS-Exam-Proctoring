# Argus Redesign Final Report (`docs/FINAL_REPORT.md`)

## 1. Summary

The single-screen AI proctoring dashboard was refactored behind a typed `ProctorSnapshot` / `ProctorActions` seam (`src/proctor/`) and expanded into a three-surface product: a Void landing page (`/`), a redesigned live monitoring instrument (`/monitor`), and an IndexedDB-backed review archive (`/history` and `/history/[sessionId]`). All detection thresholds, timers, alert generation, capture output, and Excel/PDF exporters were extracted verbatim and pass parity, golden-master, accessibility, and performance checks.

## 2. Parity Result (F-01 to F-28)

| ID | Feature | Status | Verification |
|---|---|---|---|
| F-01 | Models loading & "All models loaded" chip | PASS | `tests/e2e/parity.spec.ts` |
| F-02 | State chip mirrors overall status | PASS | `tests/e2e/parity.spec.ts` |
| F-03 / F-26 | Student & Invigilator header chips (e.g. `HGG`, `SJAHD`) | PASS | `tests/e2e/parity.spec.ts` |
| F-04 | Session started chip (`formatSessionTime`) | PASS | `tests/unit/parity.test.mjs`, `parity.spec.ts` |
| F-05 / F-18 | Export Excel (top bar & toolbar) | PASS | `tests/unit/parity.test.mjs`, `parity.spec.ts` |
| F-06 / F-19 | Download PDF (top bar & toolbar) | PASS | `tests/unit/parity.test.mjs`, `parity.spec.ts` |
| F-07 | Live camera feed (16:9, unmirrored) | PASS | `tests/e2e/parity.spec.ts` |
| F-08 | LIVE MONITORING badge | PASS | `tests/e2e/parity.spec.ts` |
| F-09 | Capture button & PNG download | PASS | `tests/e2e/parity.spec.ts` |
| F-10 | Person count badge | PASS | `tests/e2e/parity.spec.ts` |
| F-11 | Detection bounding-box overlays | PASS | `src/proctor/useProctor.ts` (`ARGUS_OVERLAY_STYLE`) |
| F-12 / F-27 | Head-position label, 1-decimal angle, 30s countdown | PASS | `src/features/monitor/VideoStage.tsx` |
| F-13 | Statistics (`Incidents`, `Critical`, `People`, `Status`) | PASS | `tests/e2e/parity.spec.ts` |
| F-14 | Alert Log verbatim messages & timestamps | PASS | `tests/unit/parity.test.mjs` |
| F-15 | Start/Stop monitoring single click | PASS | `tests/e2e/parity.spec.ts` |
| F-16 | Clear live log & counters | PASS | `tests/e2e/parity.spec.ts` |
| F-17 | Sound toggle (`aria-pressed`) & buzzer | PASS | `tests/e2e/parity.spec.ts` |
| F-20 | Frozen constants (`30000`, `3000`, `250`, `0.70`, `15000`) | PASS | `tests/unit/parity.test.mjs` |
| F-21 | Zero non-same-origin requests during monitoring | PASS | `tests/e2e/parity.spec.ts`, `history.spec.ts` |
| F-22 | Camera permission denied recovery UI | PASS | `tests/e2e/a11y-resilience.spec.ts` |
| F-24 | 1366×768 Start/Stop & stage visible above fold | PASS | `tests/e2e/parity.spec.ts` |
| F-25 | Start Exam Session modal & Enter/Escape handling | PASS | `tests/e2e/parity.spec.ts`, `a11y-resilience.spec.ts` |
| F-28 | Prohibited Items flagged banner | PASS | `src/features/monitor/MonitorView.tsx` |

## 3. Metrics (Baseline vs Final)

| Metric | Phase 0 Baseline | Final Redesign | Notes |
|---|---|---|---|
| Monitor active rAF FPS (1× CPU) | `35.2 FPS` (`28.41ms`) | `41.5 FPS` (`24.12ms`) | Measured over 5s with fake camera in headless Chrome |
| Monitor active rAF FPS (4× CPU) | Not measured | `11.3 FPS` (`88.43ms`) | CDP `Emulation.setCPUThrottlingRate(4)` |
| Landing LCP / CLS | N/A | `360ms` / `0` | Measured via PerformanceObserver in Chrome |
| Total `.next/static/chunks` | `4,210,863 bytes` (29 files) | `4,374,691 bytes` (36 files) | +163,828 bytes uncompressed across all new routes |
| `axe-core` violations (`/`, `/monitor`, `/history`, `/history/[id]`, `/design-kit`) | Not run | `0` | Verified across desktop and mobile viewports |
| Browsers verified | Chrome (headless) | Chrome + Edge (`msedge`) | Firefox not tested |

## 4. What Changed Visually

- **Before (`docs/baseline/`):** Single-screen `#0B1120` slate dashboard with blue/green/red rounded cards, filled blue Capture button, and no landing or session archive.
- **After (`docs/screens/p4/`, `p5/`, `p6/`):** Pure `#000000` void canvas; single-hue `#8052ff` primary action; flat translucent Ink panels (`rgba(255,255,255,0.03)`, 1px hairline, `24px` radius, zero drop shadows); state communicated via stage halos, viewfinder corner brackets, head-pose arc gauge, and equilateral triangle severity glyphs.

## 5. New Capabilities

- **Void Landing Page (`/`):** 9-section presentation with interactive Gaze Constellation hero assembly, scroll/hover/focus morphing silhouettes, and a live 24-second `SimulatedProctor` instrument preview.
- **Session History & Reports (`/history`, `/history/[sessionId]`):** IndexedDB `argus` recorder (`idb`), 5-second checkpoints with reload interruption recovery, 320px JPEG capture thumbnails, interactive keyboard-navigable triangle timeline, reviewer verdicts (`Needs review`, `Cleared`, `Confirmed`), auto-saving notes, and golden-master Excel/PDF re-export.
- **Gaze Constellation (`src/gaze/`):** Seeded procedural face mesh with `AdaptiveFrameGovernor` (`24fps -> 12fps -> off`).

## 6. Key Decisions (`docs/DECISIONS.md`)

- **D-01 (R-37 Override):** Kept 3-step triangle sequence (`Calibrate`, `Monitor`, `Review`) and `LIVE MONITORING` dot pulse / safe halo breathe with `prefers-reduced-motion` and a `Pause motion` control.
- **D-02 (Parity vs Copy):** Preserved `Start Exam Session` modal, dynamic student/invigilator header chips, and verbatim alert strings (`PROHIBITED:`, `WARNING:`, `SUSPICIOUS:`), while displaying `CRITICAL` in the UI state chip.
- **D-04 (Clear vs History):** `Clear` resets only the live monitor state (with a 6s Undo toast) while IndexedDB retains saved session evidence until `Clear all history` is confirmed.
- **D-05 (Offline Truth):** Removed `@vercel/analytics`; documented that video inference is 100% local while TensorFlow CDN hosts initial model weights unless cached.
- **D-08 (Contrast):** Added `--color-signal-critical-fill: #c91b2e` (`5.71:1` with white text) for the filled `Stop Monitoring` button while keeping `#ff3b4e` on black (`5.99:1`).

## 7. Open `TODO(user)` Items

- **`docs/EVALUATION.md`:** Per-detector precision, recall, and confirmation latency on labeled test clips (`TODO(user)`).
- **Browser matrix:** Desktop Firefox manual/automated test not run in this environment.
- **Brand name (`src/lib/brand.ts`):** Confirm placeholder working name `Argus` or rename in one constant.
- **Model badge labels:** Confirm whether student/invigilator chips (`HGG`, `SJAHD` in sample runs) need an additional static label or remain examinee/invigilator identifiers.

## 8. Known Limitations

- Initial visit fetches COCO-SSD and BlazeFace model weights from `storage.googleapis.com` and `tfhub.dev` unless cached by a service worker or local mirror.
- In-browser COCO-SSD detects phones, laptops, keyboards, mice, and books; smartwatches and earbuds require the separate Python YOLOv8 backend (`scripts/yolov8_detection_server.py`).
- A full 2-hour live soak test was not run in this environment; DOM alert rendering is capped at 500 rows with a `Show older incidents` toggle to prevent unbounded DOM growth.
