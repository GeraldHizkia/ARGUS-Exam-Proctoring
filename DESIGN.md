# Argus — Style Reference
> a constellation keeping watch over the void

**Theme:** dark (void-first, single theme, no light mode)
**Product:** Offline AI exam proctoring — detects phones, gadgets, head movement, and multiple people from a webcam, entirely in the browser.
**Lineage:** Typographic and chromatic DNA from the *Dala* style reference (black void, one violet accent, sculptural weight-400 headlines, ultra-light body, triangular particle constellation), re-engineered for a **real-time instrument** instead of a marketing site.
**Brand name:** `Argus` is a **working name** (the hundred-eyed watchman). It lives in a single constant (`src/lib/brand.ts`) and can be renamed without touching components. Product descriptor used in titles and meta: *AI exam proctoring*.

---

## 0. Design Thesis

Dala's idea was *"knowledge visualized as distributed intelligence"*: a brain made of tiny triangles floating on black. Argus keeps the void, the triangle, the violet, and the scale-over-weight typography, but changes the **subject of the constellation**: it is no longer a brain, it is **a gaze**. A mesh of triangular points forms a face; its eyes follow the cursor on the landing page and its tilt follows the examinee's real head angle inside the monitor. The same triangle becomes the **severity glyph** in every alert and the **incident marker** on every session timeline. One shape, three jobs: brand, state, and evidence.

Two registers share one token system:

| Register | Where | Rule |
|---|---|---|
| **Void** (marketing) | `/` landing | Pure Dala discipline: pure `#000`, no cards, no borders, no shadows, huge type, two-column zigzag. |
| **Instrument** (product) | `/monitor`, `/history`, `/history/[id]` | Still pure `#000` canvas, but data lives in **Ink panels**: flat translucent surfaces with a 1px hairline. No gradients, no drop shadows, no stacked card grids. State is communicated by a **halo of light**, not by colored boxes. |

> **Spend boldness in one place.** The memorable thing is the Gaze Constellation. Everything around it stays quiet, flat, and disciplined.

### 0.1 Where Argus deliberately departs from Dala

| Dala rule | Argus decision | Why |
|---|---|---|
| "Never use panels or cards" | Allowed **only** in Instrument pages, as Ink panels (§4.3) | A live dashboard has bounded data regions (video, stats, log). Whitespace alone cannot separate them under time pressure. |
| "Body text is weight 200" | 200 only at **≥ 18px on marketing**; **300 at 14–15px** inside the app | Ultra-light at small sizes on black fails legibility and fatigues eyes during a 2-hour exam session. |
| "Violet only for filled buttons" | Violet is also the **info** signal and the logo; still the **only** filled-button color except the destructive state-swap (§7.3) | Keeps brand while giving the primary slot a safe/danger duality. |
| "No other saturated colors" | Adds **three signal colors** (safe, caution, critical) | A proctoring tool without semantic color is unusable. They are reserved for state, never decoration. |
| "No gradients in UI" | Kept. Gradients only in logo and particles | — |
| "No product screenshots" | Kept for the hero. Allowed lower on the landing page as a **live component** rendered with simulated data, never a PNG | The product is the proof. |
| Hero art = brain | Hero art = **Gaze Constellation** (face mesh) | Subject-specific identity. |

---

## 1. Voice and Copy

Words are design content. Write from the examinee's and the reviewer's perspective, in plain verbs and sentence case.

- **Signals, not verdicts.** The system *flags for review*; a human decides. Never write "cheating detected" or "caught". Use **Flagged**, **Needs review**, **Head turned right for 30+ seconds**.
- **Calm, never alarmist.** Critical states are conveyed by clarity, not by exclamation marks or red screens.
- **Specific over clever.** "Camera access is blocked. Allow it in the address bar, then reload." beats "Oops!".
- **Errors never apologize and never stay vague.** State what happened and the single next step.
- **Empty states invite action.** "Quiet watch. No incidents yet."
- **One name per action, everywhere.** The button says *Stop monitoring*; the toast says *Monitoring stopped*; the log says *Session ended*. Same for *Capture*, *Clear log*, *Export Excel*, *Download PDF*.
- **No template tells:** no eyebrow label above every heading, no `A · B · C` meta strings, no `→` appended to links, no `WORD — fragment` labels. One small label per section at most, and only when it carries information.

**Canonical strings (reuse verbatim)**

| Key | Copy |
|---|---|
| Hero headline | Every exam deserves a quiet watch. |
| Hero body | Argus is an offline AI proctor that notices phones, gadgets, wandering heads, and extra faces, then hands the evidence to a human. Your video never leaves this device. |
| Primary CTA | Start a session |
| Secondary CTA | See how it works |
| Privacy statement | Nothing leaves this machine. |
| Ethics statement | Flags are signals, not verdicts. |
| Empty log | Quiet watch. No incidents yet. |
| Models loading | Loading detection models |
| Models ready | All models loaded |

---

## 2. Tokens — Colors

### 2.1 Core palette

| Name | Value | Token | Role |
|------|-------|-------|------|
| Void | `#000000` | `--color-void` | The canvas. **Pure black, never tinted near-black** (`#0b0b0b`, `#111` are forbidden). Every page background. |
| Bone White | `#ffffff` | `--color-bone-white` | Headlines, numerals, primary text, icon fills. |
| Silver Mist | `#bdbdbd` | `--color-silver-mist` | Body on marketing, tertiary text. |
| Ash Gray | `#9a9a9a` | `--color-ash-gray` | Secondary labels, inactive nav, timestamps. |
| Electric Iris | `#8052ff` | `--color-electric-iris` | Primary action fill, logo mark, focus ring, brand particles. |
| Iris Light | `#a78bff` | `--color-iris-light` | Iris **as text or icon** on black (info severity, model badges). Contrast ≈ 7.8:1. |
| Saffron Spark | `#ffb829` | `--color-saffron-spark` | Highlight emphasis in copy, **caution** signal. |
| Deep Verdant | `#15846e` | `--color-deep-verdant` | Logo gradient stop, particle teal, quiet accent washes. |

### 2.2 Signal palette (state only, never decoration)

| Name | Value | Token | Meaning | Contrast on `#000` |
|------|-------|-------|---------|-----|
| Vigil Green | `#2fd4a7` | `--color-signal-safe` | Normal, active, models ready | ≈ 11:1 |
| Saffron Spark | `#ffb829` | `--color-signal-caution` | Suspicious, needs review | ≈ 12:1 |
| Alarm Red | `#ff3b4e` | `--color-signal-critical` | Critical incident, stop, destructive | ≈ 6:1 |
| Iris Light | `#a78bff` | `--color-signal-info` | Informational events, system messages | ≈ 7.8:1 |

> The existing site uses stock green and red. Argus retunes them so green sits beside Deep Verdant, caution reuses Dala's amber (so "SUSPICIOUS" reads as the brand's own spark), and red is warmer and less neon.

### 2.3 Instrument surfaces and lines

| Token | Value | Use |
|---|---|---|
| `--surface-void` | `#000000` | Level 0, always the page. |
| `--surface-ink` | `rgba(255,255,255,0.03)` | Level 1, Ink panel fill (flat, translucent). |
| `--surface-ink-hover` | `rgba(255,255,255,0.055)` | Hover or selected row. |
| `--line-faint` | `rgba(255,255,255,0.08)` | Ink panel border, row dividers. |
| `--line-strong` | `rgba(255,255,255,0.16)` | Focused inputs, active filter chip. |
| `--wash-safe` | `rgba(47,212,167,0.10)` | Chip background for safe. |
| `--wash-caution` | `rgba(255,184,41,0.12)` | Chip or row wash for caution. |
| `--wash-critical` | `rgba(255,59,78,0.14)` | Chip or row wash for critical. |
| `--wash-iris` | `rgba(128,82,255,0.14)` | Chip background for info or model badge. |
| `--halo-safe` / `-caution` / `-critical` | signal color at 22% / 26% / 34% | Stage halo (§6). |

### 2.4 Particle spectrum (Gaze Constellation only)

`#8052ff` violet, `#ffb829` amber, `#2fd4a7` teal, `#d946ef` magenta, `#4d7cff` blue. Particles are **never grayscale**. Distribution weights: violet 34%, blue 22%, teal 18%, magenta 14%, amber 12%.

---

## 3. Tokens — Typography

**Family:** `Inter` (variable, via `next/font/google`, `latin` subset, `display: swap`) as the stated Dala substitute for PPNeueMontreal. Enable `font-feature-settings: "ss01" on, "cv11" on`. **Numerals always use `font-variant-numeric: tabular-nums`** so live counters and timestamps never jitter.
**No monospace face.** Telemetry is set in Inter with tabular figures. This keeps one voice and avoids the "monospace for data" default.

**Hierarchy comes from scale and tracking, not weight.** Every headline is weight 400.

| Role | Weight | Size | Line height | Tracking | Token | Used for |
|---|---|---|---|---|---|---|
| display | 400 | `clamp(56px, 9vw, 113px)` | 1.0 | -0.04em | `--text-display` | Landing hero only |
| heading-lg | 400 | `clamp(44px, 6vw, 78px)` | 1.05 | -0.04em | `--text-heading-lg` | Landing section statements, **telemetry numerals** |
| heading | 400 | 48px | 1.1 | -0.035em | `--text-heading` | Page titles (History) |
| heading-sm | 400 | 42px | 1.2 | -0.04em | `--text-heading-sm` | Report title, CTA subtitle |
| subheading | 400 | 36px | 1.2 | -0.02em | `--text-subheading` | Landing step titles |
| heading-xs | 400 | 27px | 1.0 | 0 | `--text-heading-xs` | Panel titles, session date |
| heading-2xs | 400 | 24px | 1.25 | -0.02em | `--text-heading-2xs` | Head-pose label (NORMAL) |
| body-lg | **200** | 18px | 1.5 | 0 | `--text-body-lg` | **Marketing body only** |
| body | **300** | 15px | 1.5 | 0 | `--text-body` | In-app body, log messages |
| label | 500 | 13px | 1.3 | 0.02em | `--text-label` | Stat labels, field labels |
| nav | 600 | 14px | 1.2 | 0.025em, uppercase | `--text-nav` | Nav links and pill-button text |
| caption | 400 | 12px | 1.5 | 0.01em | `--text-caption` | Timestamps, helper text |

Rules:
- Weight 200 never appears below 18px. Weight 300 is the in-app floor for text ≥ 14px.
- Uppercase is reserved for **nav and button text** (Dala's signature) and **severity words inside alert rows**. Stat labels use sentence case.
- Marketing line length ≤ 62ch; in-app message lines wrap, never truncate with an ellipsis if they carry meaning.
- Letter-spacing `-0.04em` on every size ≥ 42px.

---

## 4. Spacing, Shape, Layout, Elevation

### 4.1 Spacing (base 6px, comfortable)

`6, 12, 18, 24, 30, 36, 60, 96, 120` → `--spacing-6 … --spacing-120`. Instrument pages use `6–36`; Void pages use `60–120` between sections.

### 4.2 Radius

| Element | Value | Token |
|---|---|---|
| Buttons, chips, tags, toggles | 9999px (pill) | `--radius-full` |
| Video stage, Ink panels, nav capsule, modals | 24px | `--radius-3xl` |
| Inner thumbnails, inputs, tooltips | 12px | `--radius-md` |
| Severity triangle corners | 1.5px (sharp, slightly softened) | — |

### 4.3 Surfaces and elevation

**No drop shadows anywhere.** Depth is made from three things only: translucency, hairlines, and **halo** (a flat colored outer glow via `box-shadow: 0 0 0 1px <line>, 0 0 48px <halo>`, used exclusively for state).

| Level | Name | Spec | Allowed on |
|---|---|---|---|
| 0 | Void | `#000` | Everything |
| 1 | Ink panel | `--surface-ink` + 1px `--line-faint` + radius 24 + padding 24–30 | Instrument pages only |
| 1b | Video stage | Ink panel variant, padding 0, `overflow:hidden`, corner brackets (§7.6) | `/monitor` only |
| 2 | Action | `--color-electric-iris` fill (or alarm-red in destructive state-swap) | **One** filled button per view |
| Overlay | Dialog | `rgba(0,0,0,0.72)` scrim + Ink panel at `--surface-ink` over `backdrop-filter: blur(24px)` | Confirmations, export menu |

Never nest Ink panels. Inside a panel, separate items with hairlines or whitespace, never with another panel.

### 4.4 Layout

| Context | Rule |
|---|---|
| Void page | Max-width 1280px centered, two-column asymmetric zigzag, 1 or 2 elements per viewport, section gap 96–120px. |
| Instrument shell | Max-width 1600px, 24px gutters, 56px top bar. |
| Monitor grid | 12 columns, gap 24. Stage `col-span-8`, rail `col-span-4` at ≥ 1280px; ≥ 1024px: 7/5; below 1024px stack with the **stage first**. |
| History | Single column, max-width 1120px, full-width rows (no grid of cards). |
| Mobile | The monitor remains fully functional ≥ 360px; toolbar wraps to two rows, rail becomes a bottom sheet-free stacked section. |

---

## 5. Signature — The Gaze Constellation

### 5.1 Concept
A cloud of **outlined triangles** (1–1.5px stroke, sharp, saturated) arranged as a stylized face mesh: denser at the eyes, brow, jawline, and lips; sparse across cheeks and forehead; a halo of drifting strays outside the silhouette.

### 5.2 Behavior by context

| Context | Particle count (desktop / tablet / mobile) | Behavior |
|---|---|---|
| Landing hero | 1600 / 900 / 500 | **One orchestrated assembly** on first load (≈ 1.8s): strays converge into the face. Then idle drift. Two dense "eye" clusters follow the cursor (max offset 12px); cursor repels nearby points (radius 180px, spring back). |
| Landing "What it sees" | same canvas, sticky | Morphs between target silhouettes as the list item in focus changes: **phone** rectangle, **gadget** (earbud and watch outline), **head turn** (face rotating), **two faces**. Morph 700ms, `cubic-bezier(.2,.8,.2,1)`. |
| Landing privacy | 600 | Particles orbit **inside** a device outline and never cross it. |
| Monitor ambient | 120 max, ≤ 10% opacity | Slow drift behind the layout. **Parallax tilts ±8px with the live head angle** if the pose value is available through the shared store (throttled to 10Hz). On an incident, nearby particles flash the severity color for 600ms. |
| History / Report | 0 | None. These pages are for reading. |

### 5.3 Engineering contract
- Single `<canvas aria-hidden="true">`, Canvas 2D, batched draw per color, DPR capped at 2.
- Frame cap: 60fps on landing, **24fps in monitor**. Pauses when the tab is hidden or the canvas is off-screen (`IntersectionObserver`).
- **Detection always has priority.** In `/monitor`, the particle layer measures its own frame time and **drops to 12fps, then disables itself**, before the detection loop is allowed to lose throughput. Particle code must never run on the same tick as inference.
- `prefers-reduced-motion: reduce` renders one static frame, no drift, no morph, no flash.
- Point sets are generated procedurally once (seeded PRNG) and cached; target shapes for morphs are sampled from inline SVG paths.

---

## 6. State System (the page changes light, not layout)

Monitoring state is expressed through **halo, chip, and glyph**, in sync. The layout never shifts between states.

| State | Chip label | Signal | Stage halo | Motion | Triggered when |
|---|---|---|---|---|---|
| Idle | Standby | Ash | none | none | Before start |
| Loading | Loading detection models | Ash | none | rotating triangle spinner | Models loading |
| Ready | All models loaded | Safe | none | none | Models ready, not started |
| Normal | NORMAL | Safe | 22% green, 4s slow breathe | breathe | Active, no flags |
| Suspicious | SUSPICIOUS | Caution | 26% saffron | one 600ms pulse on entry | Existing suspicious logic fires |
| Critical | CRITICAL | Critical | 34% red | two edge-vignette pulses (1.2s each), then steady halo | Existing critical logic fires |
| Stopped | Stopped | Ash | none | none | Monitoring stopped |
| Error | Camera blocked, or model failed | Critical outline | none | none | Permission denied or load failure; show the single next step |

- **Critical never opens a modal** and never covers the exam content. It uses halo, vignette, log row, and (if enabled) the existing audio alert.
- State color must always be paired with **text and glyph shape** (see §11).

---

## 7. Components

### 7.1 Logo lockup
Small angular triangle fragment in `#8052ff` fading to `#15846e` (the only gradient in the product chrome) beside the wordmark in white, 14px/600, uppercase, 0.025em tracking. A **dot at the triangle's center** acts as an eye; it stays flat white.

### 7.2 Navigation
- **Landing:** transparent, no border, no blur. Logo left; links *How it works*, *Privacy*, *FAQ* in nav type (`#9a9a9a`, white on hover/active); the single violet pill *Start a session* on the right.
- **App shell (56px):** transparent over void with a `--line-faint` bottom hairline. Logo, tabs *Monitor* and *History* (active = white with a 2px iris underline that is a 6px-wide triangle notch, not a full-width bar), center cluster of state chip + model badges + session clock, right cluster of Export Excel and Download PDF (ghost pills).

### 7.3 Buttons

| Variant | Spec | Rule |
|---|---|---|
| **Primary pill** | `#8052ff` fill, white 14px/600 uppercase, 0.025em, height 45px, padding 14.4×16px, radius 9999 | Exactly **one filled button per view**. |
| **Primary, destructive state** | Same shape, `#ff3b4e` fill, white text | The monitor's primary slot **swaps** between *Start monitoring* (violet) and *Stop monitoring* (red). Still one filled button. |
| **Secondary (outline)** | Transparent, 1px `--line-strong`, white text, same height/shape | Clear log, Capture (in toolbar), export actions |
| **Ghost** | No background, no border, `#9a9a9a`→white on hover | Nav, inline links, "See how it works" |
| **Icon toggle** | 44×44 pill/circle, outline; `aria-pressed`; pressed = `--wash-iris` + iris-light icon | Sound on/off |
| **Capture (on stage)** | Outline pill with blurred void backdrop, **not filled**, camera glyph | On the video, top right. The existing site's blue fill is retired so violet stays singular. |

Focus ring on all: `outline: 2px solid #8052ff; outline-offset: 3px`. Press state: scale 0.98, 120ms. Disabled: 40% opacity, `cursor: not-allowed`.

### 7.4 Chips and badges

Pill, height 28px, padding 0 12px, 13px/500, `--wash-*` fill, matching signal text color, optional 6px leading dot.
- **State chip:** label from §6.
- **Model badges (HGG, SJAHD):** preserved exactly as labeled. `--wash-iris` fill with `--color-iris-light` text and a 12px triangle glyph. Tooltip shows the full model name if the codebase defines one; otherwise none.
- **Session chip:** *Session started 08.02.08* in `--color-ash-gray` on `--surface-ink`.
- **Live badge:** 6px dot with 1.6s opacity pulse + "LIVE MONITORING" (uppercase allowed here, it is a status word), on a void-blur backdrop over the video.
- **People badge:** "1 Person" in safe; "2 People" and above switch to caution; a count of 0 switches to caution with the label "No face".

### 7.5 Severity glyph (the signature reused)

An equilateral triangle, 14px, 1.5px stroke.

| Severity | Glyph | Color | Text label in rows |
|---|---|---|---|
| Info | Outline | `--color-signal-info` | INFO |
| Suspicious | Outline + 3px center dot | `--color-signal-caution` | SUSPICIOUS |
| Critical | **Filled**, one soft pulse on insert | `--color-signal-critical` | CRITICAL |

### 7.6 Video stage

- Ink panel variant, radius 24, camera feed `object-fit: cover`, **mirror behavior unchanged** from the current implementation.
- **Viewfinder corner brackets:** four 18px L-shaped 1.5px strokes inset 14px, in white at 40% opacity; they take the halo color at 90% when the state is Suspicious or Critical.
- **Overlays (top):** Live badge left; Capture and People badge right.
- **Head-pose HUD (bottom-left), on a void-blur backdrop, radius 12:** label NORMAL at 24px in signal color; below it "Angle: -1.8 degrees" in caption type with tabular figures; beside it a **half-circle arc gauge** (72px wide) with a triangle needle that rotates with the angle; the arc segments beyond the threshold are colored caution then critical. The text readout is retained in full; the gauge is additive.
- **Detection boxes (phone, gadget, extra face):** drawn by the existing canvas code. Restyle through constants only: 2px stroke in the severity color, **corner-only brackets** instead of full rectangles where feasible, label chip above the box in 12px/600 on the severity wash.
- **Halo:** the panel's outer glow per §6.

### 7.7 Telemetry (Statistics)

Inside one Ink panel titled *Statistics* (27px). A 2×2 arrangement with **no inner borders**: each cell is a `label` (13px/500, Ash) over a numeral at `heading-lg` scale (clamped 56–78px, weight 400, tabular-nums).

| Cell | Numeral color |
|---|---|
| Incidents | white (0), caution (≥ 1) |
| Critical | white (0), critical (≥ 1) |
| People | safe at 1, caution otherwise |
| Status | `heading-xs` word in the state signal color ("Active", "Stopped") |

Numerals transition with a 240ms vertical roll when they change (respect reduced motion). This replaces Dala's whitespace-only treatment with something readable at a glance from a meter away.

### 7.8 Alert log

Ink panel titled *Alert Log* with a count and three **filter chips**: All, Suspicious, Critical (additive; default All).
- Row: `[glyph] SEVERITY  message  [time]`; hairline between rows; row padding 14×0; message in body (15/300) white; time in caption Ash, tabular. Critical rows get `--wash-critical` and a 2px left rule in critical red; suspicious rows get `--wash-caution` and a caution rule. Info rows get neither.
- **Never alter the message string.** Severity is derived for display by parsing the existing prefix (`SUSPICIOUS:`, `CRITICAL:`, or none → info). The raw string stays what is exported to Excel and PDF.
- Newest on top; panel scrolls internally at `max-height: 420px`, scrollbar thin and Ash. Insert animation 240ms height-and-fade.
- `role="log"`, `aria-live="polite"`. Critical rows are additionally announced through an off-screen `aria-live="assertive"` region.
- Empty: the quiet-watch state with a resting 5-point mini constellation.

### 7.9 Control toolbar (below the stage)

Order is fixed and identical to the current page: **Primary (Stop/Start monitoring)** · **Clear** · **Sound toggle** · **Excel** · **PDF**. Primary grows to fill remaining width; the others are fixed-size outline pills. Clear shows an **Undo toast (6s)** instead of a blocking confirm, so it stays one click as today. Stop remains a single click.

### 7.10 Header export cluster
"Export Excel" and "Download PDF" stay in the top bar as well as the toolbar, as in the current page. Ghost pills with a document glyph.

### 7.11 Toasts
Bottom-center Ink pill, 13px, auto-dismiss 4s, `role="status"`. Used for Captured, Log cleared (with Undo), Exported, Monitoring stopped.

### 7.12 Session row (History)
Full-width row, no card. Left: date at `heading-xs`, time range in Ash. Middle: duration, peak people count, and three tiny glyph-count pairs (info, suspicious, critical). Right: a 160px **mini timeline** (hairline axis with triangle markers positioned by time) and a ghost "Open report". Hover: `--surface-ink-hover`, 240ms. Whole row is one link with a visible focus ring.

### 7.13 Session timeline (Report)
A horizontal axis across the full panel width labeled with real clock times. Each incident is a **triangle marker** in its severity glyph; clusters within 20px merge into a count marker. Hover or focus shows a tooltip (Ink, radius 12) with severity word, message, and time. Click scrolls the incident list to that row and highlights it for 1.2s. Keyboard: Left/Right arrows move between markers.

### 7.14 Incident detail row
Severity glyph, message, time, optional **evidence thumbnail** (12px radius, 96×64, from Capture), and a **reviewer verdict** segmented control: *Needs review* (default), *Cleared*, *Confirmed*. A note field sits below (auto-saving locally). Language reinforces human judgment.

### 7.15 Accordion (FAQ)
Hairline-separated rows, question at `heading-2xs`, answer at body-lg 200, a 14px triangle that rotates 90° when open. No card.

### 7.16 Empty and error states
One 27px sentence, one 15px explanation, one action. The constellation shrinks to a small resting cluster. Camera-blocked error includes browser-agnostic recovery text and a *Try again* secondary button.

---

## 8. Page Compositions

### 8.1 Landing `/` (Void register)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ▲ ARGUS            HOW IT WORKS   PRIVACY   FAQ              [START A SESSION]│
│                                                                              │
│  Every exam deserves                        ·  ·▲ ·  ▲   ·                  │
│  a quiet watch.                          ▲ · ▲▲▲▲▲▲▲ ·▲    ← Gaze           │
│                                          ▲▲▲ ▲◉▲▲▲◉▲ ▲▲▲     Constellation   │
│  Argus is an offline AI proctor …        ·▲▲▲▲▲▲▲▲▲▲▲▲ ·    (face mesh)      │
│  [START A SESSION]   See how it works      ▲ ▲▲▲▲▲▲▲ ▲                       │
└──────────────────────────────────────────────────────────────────────────────┘
```

| # | Section | Composition | Content |
|---|---|---|---|
| 1 | Hero | Left headline (display) + body-lg + one pill + one ghost link; right constellation | Canonical hero copy |
| 2 | Privacy | Left big statement "Nothing leaves this machine." (heading-lg); right device-outline orbit visual | Offline models, no upload, local storage only, delete anytime |
| 3 | What it sees | Left: four stacked rows (large 42px labels, one sentence each): *Phones*, *Gadgets*, *Head movement*, *Multiple people*. Right: sticky constellation morphing per focused row | Maps 1:1 to real detectors |
| 4 | How it works | Three **numbered** steps (genuine sequence): *Calibrate*, *Monitor*, *Review*, laid out as a horizontal line with triangle nodes, each with a 2-sentence description | Check camera and models → run the session → open the report and decide |
| 5 | Live instrument | Full-width **real Monitor components** with simulated looping data (no `<img>`), framed by a void gap | Proves the product without a screenshot |
| 6 | Human in the loop | Left statement "Flags are signals, not verdicts."; right text on reviewer verdicts, notes, exportable evidence | Ethics and limits |
| 7 | FAQ | Accordion | Offline? Accuracy? What is stored? Which browsers? Can it run on a school PC? |
| 8 | Closing CTA | Giant `heading-lg` line + single violet pill | "Run your next exam with a quiet watch." / Start a session |
| 9 | Footer | Void, one line of ghost links, small constellation | — |

**The one orchestrated moment:** hero assembly (§5.2). No fade-and-slide-up on sections, no hover lift. Sections 3 and 5 use the shared canvas and live components as their only motion.

### 8.2 Monitor `/monitor` (Instrument register)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ ▲ ARGUS  MONITOR HISTORY    (All models loaded)(NORMAL)(HGG)(SJAHD)(Session 08.02.08)   (Excel)(PDF) │
├───────────────────────────────────────────────────┬────────────────────────┤
│ ┌ ┐                                         ┌ ┐   │  Statistics            │
│  ● LIVE MONITORING          (Capture)(1 Person)   │  Incidents   Critical  │
│                                                   │    1           1       │
│              camera feed                          │  People      Status    │
│                                                   │    1         Active    │
│  ┌──────────────┐                                 ├────────────────────────┤
│  │ NORMAL ◠     │                                 │  Alert Log  [All][Susp][Crit]│
│  │ Angle -1.8°  │                                 │  ▲ SUSPICIOUS  Head … 08.02.45│
│ └ ┘                                         └ ┘   │  ─────────────────────  │
├───────────────────────────────────────────────────┴────────────────────────┤
│ [ ■ STOP MONITORING ──────────────]  (Clear) (🔊) (Excel) (PDF)             │
└────────────────────────────────────────────────────────────────────────────┘
```

Behavior and content are **identical** to the current page (see §13). Only presentation, hierarchy, and the additive items listed in §7 change.

### 8.3 History `/history`
Title *Sessions* (48px). Beneath it three floating numerals on void (no panel): total sessions, total incidents, critical incidents, at heading-lg scale. Then the session rows (§7.12), newest first, with a search-by-date field and a *Clear all history* ghost action (confirm dialog, destructive red text). Empty state: "No sessions yet. Start one and its report appears here."

### 8.4 Report `/history/[id]`
Header: date at heading-sm, duration, peak people, and the single primary action *Download PDF* (violet), with *Export Excel* as outline. Below: **Session timeline** (Ink panel), then **Incidents** list with evidence and verdicts, then a short **Session summary** in prose generated from counts ("1 critical and 3 suspicious flags across 52 minutes. Most flags occurred between 08.40 and 08.55."). A *Back to sessions* ghost link sits top-left.

---

## 9. Motion

| Motion | Spec |
|---|---|
| Micro (hover, press) | 120ms, `ease-out` |
| State change (chip, halo) | 400ms cross-fade, `cubic-bezier(.2,.8,.2,1)` |
| Numeral roll | 240ms |
| Alert insert | 240ms height + opacity |
| Hero assembly | 1.8s, once per load, skippable on click or on `prefers-reduced-motion` |
| Section morph | 700ms |
| Critical pulse | 2 × 1.2s vignette at 12% edge opacity |

Motion either **answers an action** (open, expand, confirm) or **announces a state** (halo, pulse). Nothing moves for decoration except the idle constellation drift.

---

## 10. Iconography and Imagery

- **Icons:** `lucide-react`, 1.5px stroke, 18px, currentColor. Camera, Download, FileSpreadsheet, FileText, Volume2, VolumeX, RotateCcw, Square (stop), Play, ShieldCheck. Replace emoji and filled icon packs if present.
- **Triangles** are the only decorative primitive. No stock illustrations, no 3D renders, no photography. Evidence thumbnails in reports are user data, not decoration.
- **Favicon:** the logo triangle with its eye dot, on transparent.
- **OG image:** a static render of the constellation on black with the headline in 78px.

---

## 11. Accessibility and Performance Floor

**Accessibility**
- **Never color alone:** every severity has a distinct glyph shape and a text label.
- Contrast ≥ 4.5:1 for all text (every token above passes on `#000`; Iris `#8052ff` is ≈ 4.6:1 and is reserved for fills, with Iris Light for text).
- Visible focus ring on every interactive element; full keyboard operation; logical tab order (stage controls before rail).
- Targets ≥ 44px on touch; icon toggles expose `aria-pressed`; the live badge and chips are `role="status"`.
- `prefers-reduced-motion` removes drift, morph, flash, pulse, and roll.
- Screen-reader summary of the head-pose HUD: "Head position normal, angle minus 1.8 degrees."
- The sound alert is optional and defaults to the **current behavior**; the toggle state is announced.

**Performance**
- Landing LCP < 2.0s on a mid-range laptop; CLS < 0.02.
- Monitor route adds ≤ 60KB gzip of JS over the current baseline.
- **Detection throughput must not regress more than 5%** against the Phase 0 baseline measured in the orchestrator.
- Fonts: one variable Inter file; no layout shift (use `next/font`).
- Canvas particle layer is code-split and lazy-loaded; the monitor never waits on it.

**Privacy (a design feature, not a footnote)**
- No network calls with video or frames. No third-party analytics or fonts at runtime.
- History is stored in **IndexedDB on this device**, with a visible *Clear all history* control and a note on the History page: "Stored on this device only."

---

## 12. Do's and Don'ts

### Do
- Keep `#000000` as every page background.
- Set every headline at weight 400; build hierarchy with scale and `-0.04em` tracking.
- Use weight 200 for body only on marketing at ≥ 18px; use weight 300 in the app.
- Use `#8052ff` fills for the **single** primary action per view; swap to red only for Stop.
- Express state with **halo + chip + glyph** together.
- Use tabular numerals for anything that updates live.
- Keep Instrument panels flat: translucent fill, 1px hairline, radius 24, no shadow.
- Derive severity styling from the existing message prefix without modifying the message.
- Treat every flag as a **signal for human review**.

### Don't
- Don't introduce cards on the landing page, nest Ink panels, or build card grids.
- Don't use gradients in components (only the logo and particles).
- Don't use drop shadows, tinted near-black backgrounds, or the default blue link color.
- Don't put multiple filled buttons in view; don't keep the old blue Capture fill.
- Don't use red as decoration or for anything except critical and Stop.
- Don't write "cheating detected", "caught", or other verdict language.
- Don't open a modal on a critical event, and don't move layout between states.
- Don't animate sections on scroll with fade-up, and don't let the particle layer share a frame with inference.
- Don't use a monospace face, eyebrow labels on every heading, or `→` on links.
- Don't add numbered markers unless the content is a true sequence (only *How it works* qualifies).

---

## 13. Feature Preservation Contract (summary)

The redesign is a **presentation-layer replacement**. Detection, camera, model loading, alert generation, counters, sound, capture, clear, and export logic are **frozen**. Everything visible on the current monitoring page must exist after the redesign, in the same order of operation:

LIVE MONITORING badge, Capture, person count badge, head-position label and angle, Statistics (Incidents, Critical, People, Status), Alert Log with timestamps, Start/Stop monitoring, Clear, sound toggle, Excel and PDF in both the top bar and the toolbar, the "All models loaded" chip, the state chip, the HGG and SJAHD badges, and the session-started chip.

The full parity checklist with verification steps lives in `orchestrator.md` (§4).

---

## 14. Differentiation

| Typical proctoring UI | Argus |
|---|---|
| Cloud upload, opaque storage | **On-device inference and storage**, said loudly in the design |
| Red alarm panels and exclamation marks | A **calm halo** that changes light with state |
| "Cheating detected" verdicts | **Flagged for review**, reviewer verdicts and notes built in |
| Spreadsheet-style incident tables | A **timeline of triangle markers** you can scan in two seconds |
| Card grid of identical widgets | **Void plus one instrument cluster** |
| Stock illustration or a webcam screenshot | **Living Gaze Constellation** tied to the real head angle |
| Color-only status | **Shape + text + color** severity |
| Generic SaaS purple-on-white | Pure black, one violet, one amber spark, purpose-built signals |

---

## 15. Quick Start

### CSS custom properties

```css
:root {
  /* Core colors */
  --color-void: #000000;
  --color-bone-white: #ffffff;
  --color-silver-mist: #bdbdbd;
  --color-ash-gray: #9a9a9a;
  --color-electric-iris: #8052ff;
  --color-iris-light: #a78bff;
  --color-saffron-spark: #ffb829;
  --color-deep-verdant: #15846e;

  /* Signals */
  --color-signal-safe: #2fd4a7;
  --color-signal-caution: #ffb829;
  --color-signal-critical: #ff3b4e;
  --color-signal-info: #a78bff;

  /* Surfaces and lines */
  --surface-void: #000000;
  --surface-ink: rgba(255, 255, 255, 0.03);
  --surface-ink-hover: rgba(255, 255, 255, 0.055);
  --line-faint: rgba(255, 255, 255, 0.08);
  --line-strong: rgba(255, 255, 255, 0.16);
  --wash-safe: rgba(47, 212, 167, 0.10);
  --wash-caution: rgba(255, 184, 41, 0.12);
  --wash-critical: rgba(255, 59, 78, 0.14);
  --wash-iris: rgba(128, 82, 255, 0.14);
  --halo-safe: rgba(47, 212, 167, 0.22);
  --halo-caution: rgba(255, 184, 41, 0.26);
  --halo-critical: rgba(255, 59, 78, 0.34);

  /* Typography */
  --font-sans: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --text-display: clamp(56px, 9vw, 113px);
  --tracking-display: -0.04em;
  --text-heading-lg: clamp(44px, 6vw, 78px);
  --tracking-heading-lg: -0.04em;
  --text-heading: 48px;
  --text-heading-sm: 42px;
  --text-subheading: 36px;
  --text-heading-xs: 27px;
  --text-heading-2xs: 24px;
  --text-body-lg: 18px;   /* weight 200, marketing only */
  --text-body: 15px;      /* weight 300, app */
  --text-label: 13px;
  --text-nav: 14px;
  --text-caption: 12px;

  /* Spacing */
  --spacing-unit: 6px;
  --spacing-6: 6px;
  --spacing-12: 12px;
  --spacing-18: 18px;
  --spacing-24: 24px;
  --spacing-30: 30px;
  --spacing-36: 36px;
  --spacing-60: 60px;
  --spacing-96: 96px;
  --spacing-120: 120px;

  /* Layout */
  --page-max-width: 1280px;
  --app-max-width: 1600px;
  --topbar-height: 56px;

  /* Radius */
  --radius-3xl: 24px;
  --radius-md: 12px;
  --radius-full: 9999px;

  /* Motion */
  --ease-signature: cubic-bezier(0.2, 0.8, 0.2, 1);
  --dur-micro: 120ms;
  --dur-state: 400ms;
}

html { background: var(--color-void); color: var(--color-bone-white); }
body {
  font-family: var(--font-sans);
  font-feature-settings: "ss01" on, "cv11" on;
  font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased;
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition-duration: 0.01ms !important; }
}
```

### Tailwind v4

```css
@theme {
  --color-void: #000000;
  --color-bone-white: #ffffff;
  --color-silver-mist: #bdbdbd;
  --color-ash-gray: #9a9a9a;
  --color-electric-iris: #8052ff;
  --color-iris-light: #a78bff;
  --color-saffron-spark: #ffb829;
  --color-deep-verdant: #15846e;
  --color-signal-safe: #2fd4a7;
  --color-signal-caution: #ffb829;
  --color-signal-critical: #ff3b4e;
  --color-signal-info: #a78bff;

  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif;

  --text-display: clamp(56px, 9vw, 113px);
  --text-heading-lg: clamp(44px, 6vw, 78px);
  --text-heading: 48px;
  --text-heading-sm: 42px;
  --text-subheading: 36px;
  --text-heading-xs: 27px;
  --text-heading-2xs: 24px;
  --text-body-lg: 18px;
  --text-body: 15px;
  --text-label: 13px;
  --text-nav: 14px;
  --text-caption: 12px;

  --spacing-6: 6px;
  --spacing-12: 12px;
  --spacing-18: 18px;
  --spacing-24: 24px;
  --spacing-30: 30px;
  --spacing-36: 36px;
  --spacing-60: 60px;
  --spacing-96: 96px;
  --spacing-120: 120px;

  --radius-3xl: 24px;
  --radius-md: 12px;
  --radius-full: 9999px;

  --ease-signature: cubic-bezier(0.2, 0.8, 0.2, 1);
}
```

---

## 16. Agent Prompt Guide

**Quick color reference:** text `#ffffff` / `#bdbdbd` / `#9a9a9a`; canvas `#000000`; primary action `#8052ff`; info `#a78bff`; safe `#2fd4a7`; caution `#ffb829`; critical `#ff3b4e`; hairline `rgba(255,255,255,0.08)`; Ink fill `rgba(255,255,255,0.03)`.

**Example component prompts**

1. **Hero:** Full-bleed `#000000`. Two columns. Left: headline "Every exam deserves a quiet watch." at `clamp(56px, 9vw, 113px)` Inter weight 400, white, tracking `-0.04em`, line-height 1.0. Body at 18px weight 200, `#bdbdbd`, max-width 480px: "Argus is an offline AI proctor that notices phones, gadgets, wandering heads, and extra faces, then hands the evidence to a human. Your video never leaves this device." Below: one filled violet pill "Start a session" (`#8052ff`, 14px/600 uppercase, 0.025em, 45px tall) and a ghost link "See how it works" in `#9a9a9a`. Right: canvas Gaze Constellation (1600 outlined triangles forming a face mesh, eye clusters following the cursor). No cards, no borders, no images.

2. **Video stage:** 24px-radius Ink panel (`rgba(255,255,255,0.03)`, 1px `rgba(255,255,255,0.08)`), camera feed filling it, four 18px corner brackets in white at 40%. Top-left "LIVE MONITORING" badge with a pulsing 6px safe-green dot on a blurred-void backdrop. Top-right an outline "Capture" pill and a "1 Person" safe chip. Bottom-left a 12px-radius HUD: "NORMAL" at 24px `#2fd4a7`, "Angle: -1.8 degrees" at 12px `#9a9a9a`, and a 72px half-circle arc gauge with a triangle needle. Outer halo `0 0 48px rgba(47,212,167,0.22)` breathing every 4s.

3. **Telemetry:** One Ink panel titled "Statistics" (27px, weight 400). 2×2 grid, no inner borders. Each cell: label 13px/500 `#9a9a9a`, numeral `clamp(56px,6vw,78px)` weight 400 tabular-nums. Incidents numeral turns `#ffb829` when ≥ 1; Critical turns `#ff3b4e` when ≥ 1; Status shows "Active" at 27px in `#2fd4a7`.

4. **Alert row:** `[14px filled triangle #ff3b4e] CRITICAL` (13px/600 uppercase) then message "Head turned RIGHT for 30+ seconds" at 15px weight 300 white, time "08.02.45" at 12px `#9a9a9a` right-aligned. Background `rgba(255,59,78,0.14)` with a 2px left rule `#ff3b4e`; 1px bottom hairline; 240ms insert animation. The message string is rendered exactly as received.

5. **Toolbar:** Row below the stage: filled red pill "Stop monitoring" (`#ff3b4e`) with a square glyph, flex-grow; then outline pills "Clear", a 44px icon toggle with `aria-pressed` for sound, "Excel", "PDF". When stopped, the first pill becomes violet "Start monitoring".

6. **Session row:** Full-width, no card. Left date "Tue 16 Dec" at 27px and "08.02 to 08.54" at 12px Ash. Middle "52 min", "peak 1 person", and three glyph-count pairs. Right a 160px mini timeline with triangle markers. Hover fills `rgba(255,255,255,0.055)` over 240ms; the whole row is a link with a 2px iris focus ring.

7. **Report timeline:** Ink panel, full-width horizontal axis with clock labels every 10 minutes in 12px Ash; each incident a 14px severity triangle at its time position; hover shows a 12px-radius tooltip with severity word, message, time; click scrolls to and highlights the incident row for 1.2s.
