# Reviewer Q&A (`docs/REVIEWER_QA.md`)

**Q: Why run detection in the browser instead of sending video to a backend server?**
Video frames stay in browser memory and never leave the machine, removing server video ingestion costs and privacy exposure. An optional Python YOLOv8 backend (`scripts/yolov8_detection_server.py`) still exists in the repository for specialized classes like smartwatches and earbuds, while the web app itself runs standalone with TensorFlow.js (`coco-ssd` + `blazeface`).

**Q: Are model weights 100% offline?**
Inference and video processing are 100% local. Initial weight loading fetches `coco-ssd` (`storage.googleapis.com`) and `blazeface` (`tfhub.dev`) over HTTPS unless already cached by the browser. Once `All models loaded` appears, zero external network requests are made during a monitoring session (verified by Playwright network assertions in `tests/e2e/parity.spec.ts`).

**Q: Why keep thresholds like `0.15` for phones and `30s` for head turns unchanged?**
Per the Frozen Core directive, thresholds, timers, alert generation, and export formatting were extracted verbatim into `src/proctor/` so redesigning the interface would not alter detection sensitivity or invalidate historical comparisons.

**Q: Why does clicking `Clear` in the monitor not delete the session in `/history`?**
`Clear` resets the live counters and live log on `/monitor` just as in the original app. `useSessionRecorder` preserves the saved session in IndexedDB so an accidental click during an exam cannot destroy evidence; reviewers delete stored data explicitly via `Clear all history` on `/history`.

**Q: How do you ensure particle animations don't slow down AI detection?**
`GazeCanvas` runs at a 24fps cap on `/monitor` (with `AdaptiveFrameGovernor` dropping to 12fps and then disabling itself if draw time rises) and pauses automatically when hidden or off-screen. Under 4× CPU throttling in Chrome, the 4 Hz detection loop continued running cleanly.
