# Detection Evaluation Protocol (`docs/EVALUATION.md`)

> Note: Benchmark metrics below are intentionally left as `TODO(user)` until evaluated against a labeled clip set. Never fabricate precision or recall numbers.

## 1. Evaluation Protocol

1. Record 10–15 short webcam test clips (30–60s each) under representative lighting covering:
   - Baseline normal posture (no objects)
   - Mobile phone visible in hand / on desk (`cell phone`)
   - Book or printed sheet (`book`)
   - Laptop / secondary keyboard (`laptop`, `keyboard`)
   - Prolonged head turn left/right (`>= 30s`)
   - Second person entering the frame (`multiple_people`)
2. Label ground-truth intervals (`[start_sec, end_sec, class]`) for each clip.
3. Run `/monitor` against each clip (or virtual camera feed) and export the session Excel/JSON log.
4. Compute True Positives (TP), False Positives (FP), and False Negatives (FN) per detector class, plus time-to-confirm latency.

## 2. Results Table

| Detector | Clips Tested | Precision | Recall | Mean Confirmation Latency | Notes |
|---|---|---|---|---|---|
| Mobile phone (`cell phone` / `remote`) | `TODO(user)` | `TODO(user)` | `TODO(user)` | `TODO(user)` | Min confidence 0.15 / 0.20, 3-frame confirmation |
| Laptop / Keyboard / Mouse / Book | `TODO(user)` | `TODO(user)` | `TODO(user)` | `TODO(user)` | Min confidence 0.50–0.55, 3-frame confirmation |
| Head turn (`>= 30s`) | `TODO(user)` | `TODO(user)` | `TODO(user)` | `TODO(user)` | Angle > 12 deg, 3s normal hysteresis |
| Multiple people | `TODO(user)` | `TODO(user)` | `TODO(user)` | `TODO(user)` | Rolling median of 5 frames, min area 15,000 |
