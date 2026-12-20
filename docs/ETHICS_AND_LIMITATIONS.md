# Ethics and Limitations (`docs/ETHICS_AND_LIMITATIONS.md`)

## 1. Signals, Not Verdicts

Argus does not decide whether an examinee cheated. Automated detections (objects, head angle, multiple faces) are surfaced strictly as timestamped flags for human review (`Needs review`, `Cleared`, `Confirmed`).

## 2. Known False-Positive Sources

- **Lighting and glare:** Strong backlighting, shadows, or screen reflections can reduce BlazeFace confidence or distort bounding boxes.
- **Glasses and eyewear:** Heavy frames or glare on lenses can affect facial landmark stability around the eyes.
- **Cultural and neurodivergent gaze norms:** Looking away while thinking, reading physical notes when permitted, or stimming movements can trigger `turning_left` / `turning_right` timers even when no misconduct occurs.
- **Accessibility & assistive equipment:** Extra monitors, adaptive hardware, or nearby caregivers for examinees with accommodations can trigger `multiple_people` or object flags (`laptop`, `keyboard`, `mouse`).
- **Model scope (COCO-SSD):** In-browser COCO-SSD detects `cell phone`, `remote`, `laptop`, `keyboard`, `book`, and `mouse`. It does not reliably detect smartwatches or earbuds in browser-only mode (`src/proctor/constants.ts`).

## 3. Human Review Workflow

1. During an exam, a proctor can take a manual `Capture` or rely on timestamped flags.
2. After stopping (or recovering an interrupted session), the reviewer opens `/history/[sessionId]`.
3. Every flagged event defaults to `Needs review`, can be marked `Cleared` or `Confirmed`, and accepts an optional reviewer note explaining context.
4. Notes and verdicts stay in the browser's IndexedDB store on the device.

## 4. Data Retention & Consent Recommendation

- **Local storage only:** Sessions, incidents, and downscaled captures live in IndexedDB (`argus` database). The `Clear all history` control on `/history` deletes all stored data from the browser.
- **Recommended examinee notice:** Inform examinees before starting that webcam inference runs locally in the browser, no video is uploaded, and flagged timestamps or captured stills may be saved locally for invigilator review.
