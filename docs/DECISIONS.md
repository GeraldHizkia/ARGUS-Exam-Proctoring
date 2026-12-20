# Architecture & Design Decisions (`docs/DECISIONS.md`)

## D-01: R-37 Override — 3-Step Workflow & Pulse/Breathe Motion (Owner Approved)
- **Context:** `DESIGN.md` §8.1 specifies a 3-step horizontal triangle sequence (`Calibrate`, `Monitor`, `Review`), colliding with `antislop` R-05 (`"How It Works" Always 3 Steps`). `DESIGN.md` §6 and §7.4 specify a 1.6s pulse on the `LIVE MONITORING` dot and a 4s breathe on the normal stage halo, colliding with `antislop` R-19 (`Endless Pulses and Loops`).
- **Decision:** Keep both per owner confirmation under `antislop` R-37, with `prefers-reduced-motion: reduce` disabling all loops and an explicit Pause/Play toggle on the ambient/hero Gaze Constellation (>5s motion per R-39).

## D-02: Parity vs Voice — Student/Invigilator Modal & Critical Label (Owner Approved)
- **Context:** `app/page.tsx` opens a `Start Exam Session` modal requiring `studentName` and `invigilatorName`, renders them as two header chips (which explains `HGG` and `SJAHD` in earlier screenshots), and writes them to Excel/PDF exports. It also displays `CHEATING DETECTED` on the status chip when `overallStatus === "cheating"`. `DESIGN.md` §1 bans verdict phrasing like "cheating detected".
- **Decision:** Preserve the `Start Exam Session` modal, dynamic student/invigilator header chips, and Excel/PDF metadata fields (F-25, F-26). Display `CRITICAL` on the UI state chip and HUD while preserving raw `alert.message` strings (`WARNING:`, `PROHIBITED:`, `SUSPICIOUS:`) verbatim in UI rows and exports.

## D-03: Alert Severity Derivation & Ordering
- **Context:** `DESIGN.md` §7.8 proposes parsing `SUSPICIOUS:` / `CRITICAL:` prefixes, whereas `app/page.tsx` emits `PROHIBITED:` and `WARNING:` (`severity: "critical"`) and `SUSPICIOUS:` (`severity: "critical"` in `addAlert`), ordered newest-first (`[alert, ...prev.slice(0, 29)]`).
- **Decision:** Keep newest-first ordering (matches both current app and `DESIGN.md` §7.8). Derive UI severity badge from `PROHIBITED:` / `WARNING:` -> `critical`, `SUSPICIOUS:` -> `suspicious`, else `info` (or explicit `severity` when set), while keeping the raw `alert.message` string untouched for Excel/PDF parity.

## D-04: Clear Log vs Saved Session History
- **Context:** `orchestrator.md` §5.4 specifies that `Clear` clears only the live view and counters while `useSessionRecorder` preserves saved incidents in IndexedDB (`argus`) so evidence cannot be lost by an accidental click.
- **Decision:** Implement `Clear` as live-only reset with a 6s Undo toast (preserving live clear parity F-16 while protecting history) and display `"Clearing the live log does not remove saved sessions."` on `/history`.

## D-05: Offline Model Asset Reality (P6 Truth in UI)
- **Context:** Recon revealed `@tensorflow-models/coco-ssd` and `@tensorflow-models/blazeface` fetch weights from `storage.googleapis.com` and `tfhub.dev` on initial load unless cached.
- **Decision:** State honestly in Landing FAQ and docs that video/inference runs 100% locally in-browser with zero frame uploads, while model weights load from CDN on first visit unless cached. Remove `@vercel/analytics` so no third-party telemetry runs.

## D-06: Font Loading Without Internet Build Failures (`next/font/google` vs TLS)
- **Context:** In this Windows environment, Turbopack requires `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1` for `next/font/google` (`Inter`).
- **Decision:** Use `Inter` via `next/font/google` (`latin`, `variable: "--font-inter"`, `display: "swap"`) per `DESIGN.md` §3, and enable `experimental.turbopackUseSystemTlsCerts: true` in `next.config.mjs` (or verify `next build` passes out of the box!).

## D-07: Sound Toggle Parity (F-17)
- **Context:** Current `app/page.tsx` has a `Volume2` button calling `initAudio` with no mute flag (`playBuzzer` always plays when audio context is initialized).
- **Decision:** Expose `soundOn` (default `true` to match current always-on buzzer behavior) and `toggleSound()` which initializes `AudioContext` and toggles mute/unmute, preserving F-17 parity while fulfilling `DESIGN.md` §7.3 `aria-pressed` icon toggle.

## D-08: WCAG AA Fill Adjustment for Destructive Button (`#c91b2e`)
- **Context:** Contrast verification via `contrast-check.py` showed `#ffffff` on `#ff3b4e` is `3.51:1` (fails WCAG AA 4.5:1 for normal text), while `#ff3b4e` on `#000000` is `5.99:1` (passes).
- **Decision:** Keep `#ff3b4e` (`--color-signal-critical`) for text, glyphs, outlines, and halos on black, and use `--color-signal-critical-fill: #c91b2e` (`5.71:1` with white text) for the filled destructive `Stop monitoring` button.

