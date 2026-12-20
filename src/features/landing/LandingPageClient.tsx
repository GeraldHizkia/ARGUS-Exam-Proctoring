"use client"

import * as React from "react"
import Link from "next/link"
import { Accordion, Button, Logo } from "@/src/ui"
import { LazyGazeCanvas, type MorphShape } from "@/src/gaze"
import { CANONICAL_COPY } from "@/src/lib/brand"
import { MonitorView } from "@/src/features/monitor"
import { useSimulatedProctor } from "@/src/simulated/SimulatedProctor"

const DETECTORS: Array<{
  id: MorphShape
  label: string
  detail: string
}> = [
  {
    id: "phone",
    label: "Phones",
    detail: "Notices a phone in view.",
  },
  {
    id: "gadget",
    label: "Gadgets",
    detail: "Notices unauthorized laptops, keyboards, mice, or books in view.",
  },
  {
    id: "headTurn",
    label: "Head movement",
    detail: "Tracks head direction and flags long turns away from the screen.",
  },
  {
    id: "twoFaces",
    label: "Multiple people",
    detail: "Counts faces and flags extra people.",
  },
]

const STEPS = [
  {
    num: "01",
    title: "Calibrate",
    body: "Allow the camera and wait for the models to load. Sit in frame and check that the head angle reads normal.",
  },
  {
    num: "02",
    title: "Monitor",
    body: "Start the session. Argus watches quietly and logs any unusual item or prolonged head turn with its timestamp.",
  },
  {
    num: "03",
    title: "Review",
    body: "Open the report, inspect each flag and capture thumbnail, and record your human decision.",
  },
]

const FAQ_ITEMS = [
  {
    id: "offline",
    question: "Does it run offline?",
    answer:
      "Inference runs entirely in your browser on this device. Model weights are fetched once on load and cached by your browser; during active monitoring, zero external network requests are made.",
  },
  {
    id: "upload",
    question: "Is video uploaded?",
    answer:
      "No. Video frames stay in browser memory on this machine and are never transmitted to any server.",
  },
  {
    id: "stored",
    question: "What is stored?",
    answer:
      "Session summaries, flagged incidents, downscaled capture thumbnails, and reviewer notes are stored locally in IndexedDB on this device. You can delete them anytime from History.",
  },
  {
    id: "wrong",
    question: "Can automated flags be wrong?",
    answer:
      "Yes. Lighting, reflections, and brief glances can trigger a flag. Every flag includes a timestamp, an optional capture, and a reviewer verdict control so a human makes the final call.",
  },
  {
    id: "browsers",
    question: "Which browsers are supported?",
    answer:
      "Verified on desktop Chrome and Microsoft Edge. Firefox was not tested in this release; local TensorFlow.js inference requires WebGL and camera access (getUserMedia).",
  },
]

export function LandingPageClient() {
  const [activeShape, setActiveShape] = React.useState<MorphShape>("phone")
  const sim = useSimulatedProctor()

  return (
    <div className="min-h-screen bg-[#000000] text-[#ffffff]">
      {/* Transparent top navigation (Void register: no border, no blur) */}
      <header className="max-w-[1280px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="min-h-[44px] inline-flex items-center rounded-full">
          <Logo />
        </Link>

        <nav aria-label="Landing navigation" className="flex flex-wrap items-center gap-6">
          <a
            href="#how-it-works"
            className="min-h-[44px] inline-flex items-center text-[14px] font-semibold uppercase tracking-[0.025em] text-[#9a9a9a] hover:text-[#ffffff] transition-colors"
          >
            How it works
          </a>
          <a
            href="#privacy"
            className="min-h-[44px] inline-flex items-center text-[14px] font-semibold uppercase tracking-[0.025em] text-[#9a9a9a] hover:text-[#ffffff] transition-colors"
          >
            Privacy
          </a>
          <a
            href="#faq"
            className="min-h-[44px] inline-flex items-center text-[14px] font-semibold uppercase tracking-[0.025em] text-[#9a9a9a] hover:text-[#ffffff] transition-colors"
          >
            FAQ
          </a>
          <Button variant="outline" href="/monitor">
            {CANONICAL_COPY.primaryCta}
          </Button>
        </nav>
      </header>

      <main>
        {/* 1. Hero */}
        <section className="max-w-[1280px] mx-auto px-6 pt-10 pb-24 lg:pt-16 lg:pb-[120px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <h1 className="text-[clamp(48px,8.2vw,113px)] font-normal leading-[1.0] tracking-[-0.04em] text-[#ffffff]">
                {CANONICAL_COPY.heroHeadline}
              </h1>
              <p className="mt-8 text-[18px] font-extralight leading-[1.55] text-[#bdbdbd] max-w-[480px]">
                {CANONICAL_COPY.heroBody}
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Button variant="primary" href="/monitor">
                  {CANONICAL_COPY.primaryCta}
                </Button>
                <Button variant="ghost" href="#how-it-works">
                  {CANONICAL_COPY.secondaryCta}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 h-[320px] sm:h-[420px] lg:h-[500px]">
              <LazyGazeCanvas mode="hero" showPauseControl />
            </div>
          </div>
        </section>

        {/* 2. Privacy */}
        <section
          id="privacy"
          className="max-w-[1280px] mx-auto px-6 py-24 lg:py-[110px]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <h2 className="text-[clamp(40px,6vw,78px)] font-normal leading-[1.05] tracking-[-0.04em] text-[#ffffff]">
                {CANONICAL_COPY.privacyHeadline}
              </h2>
              <p className="mt-8 text-[18px] font-extralight leading-[1.55] text-[#bdbdbd] max-w-[54ch]">
                {CANONICAL_COPY.privacyBody}
              </p>
            </div>
            <div className="lg:col-span-5 h-[280px] sm:h-[340px]">
              <LazyGazeCanvas mode="orbit" particleCount={600} />
            </div>
          </div>
        </section>

        {/* 3. What it sees */}
        <section
          id="what-it-sees"
          className="max-w-[1280px] mx-auto px-6 py-24 lg:py-[110px]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 space-y-2">
              {DETECTORS.map((item) => {
                const active = activeShape === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onMouseEnter={() => setActiveShape(item.id)}
                    onFocus={() => setActiveShape(item.id)}
                    onClick={() => setActiveShape(item.id)}
                    className={`w-full text-left py-6 transition-colors duration-[240ms] ${
                      active ? "text-[#ffffff]" : "text-[#9a9a9a] hover:text-[#bdbdbd]"
                    }`}
                  >
                    <span className="block text-[clamp(30px,4vw,42px)] font-normal leading-[1.15] tracking-[-0.04em]">
                      {item.label}
                    </span>
                    <span className="mt-2 block text-[18px] font-extralight leading-[1.5] text-[#bdbdbd]">
                      {item.detail}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="lg:col-span-6 lg:sticky lg:top-20 h-[320px] sm:h-[420px]">
              <LazyGazeCanvas mode="morph" morphTarget={activeShape} />
            </div>
          </div>
        </section>

        {/* 4. How it works (3-step sequence with triangle nodes per D-01) */}
        <section
          id="how-it-works"
          className="max-w-[1280px] mx-auto px-6 py-24 lg:py-[110px]"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {STEPS.map((step) => (
              <div key={step.num} className="space-y-4">
                <div className="flex items-center gap-3">
                  <svg width={14} height={14} viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M8 2L14.2 13.5H1.8L8 2Z" stroke="#8052ff" strokeWidth="1.5" />
                  </svg>
                  <span className="text-[13px] font-medium text-[#a78bff] tabular-nums">
                    {step.num}
                  </span>
                </div>
                <h2 className="text-[36px] font-normal leading-[1.2] tracking-[-0.02em] text-[#ffffff]">
                  {step.title}
                </h2>
                <p className="text-[18px] font-extralight leading-[1.55] text-[#bdbdbd]">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Live instrument preview (real components + SimulatedProctor, zero camera permissions) */}
        <section
          id="live-instrument"
          aria-label="Live instrument preview"
          className="max-w-[1280px] mx-auto px-6 py-24 lg:py-[110px]"
        >
          <div className="mb-10 max-w-[60ch]">
            <h2 className="text-[clamp(34px,4.5vw,48px)] font-normal leading-[1.1] tracking-[-0.035em] text-[#ffffff]">
              The watch in motion.
            </h2>
            <p className="mt-4 text-[18px] font-extralight leading-[1.55] text-[#bdbdbd]">
              Every indicator below runs on the same monitor layout you use during an exam, fed here by a scripted 24-second loop.
            </p>
          </div>

          <MonitorView
            snapshot={sim.snapshot}
            actions={sim.actions}
            videoRef={sim.videoRef}
            canvasRef={sim.canvasRef}
            isDemo
          />
        </section>

        {/* 6. Human in the loop */}
        <section className="max-w-[1280px] mx-auto px-6 py-24 lg:py-[110px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6">
              <h2 className="text-[clamp(40px,6vw,78px)] font-normal leading-[1.05] tracking-[-0.04em] text-[#ffffff]">
                {CANONICAL_COPY.ethicsHeadline}
              </h2>
            </div>
            <div className="lg:col-span-6 lg:pt-3">
              <p className="text-[18px] font-extralight leading-[1.6] text-[#bdbdbd] max-w-[54ch]">
                {CANONICAL_COPY.ethicsBody}
              </p>
            </div>
          </div>
        </section>

        {/* 7. FAQ */}
        <section id="faq" className="max-w-[1280px] mx-auto px-6 py-24 lg:py-[110px]">
          <h2 className="text-[48px] font-normal leading-[1.1] tracking-[-0.035em] text-[#ffffff] mb-10">
            Questions
          </h2>
          <Accordion items={FAQ_ITEMS} />
        </section>

        {/* 8. Closing CTA */}
        <section className="max-w-[1280px] mx-auto px-6 py-24 lg:py-[120px]">
          <h2 className="text-[clamp(44px,6vw,78px)] font-normal leading-[1.05] tracking-[-0.04em] text-[#ffffff] max-w-[16ch]">
            {CANONICAL_COPY.closingHeadline}
          </h2>
          <div className="mt-10">
            <Button variant="primary" href="/monitor">
              {CANONICAL_COPY.primaryCta}
            </Button>
          </div>
        </section>
      </main>

      {/* 9. Footer */}
      <footer className="max-w-[1280px] mx-auto px-6 py-12 flex flex-wrap items-center justify-between gap-6">
        <Logo size="sm" />
        <div className="flex flex-wrap items-center gap-6 text-[13px] uppercase tracking-[0.025em] text-[#9a9a9a]">
          <Link href="/monitor" className="min-h-[44px] inline-flex items-center hover:text-[#ffffff]">
            Monitor
          </Link>
          <Link href="/history" className="min-h-[44px] inline-flex items-center hover:text-[#ffffff]">
            History
          </Link>
          <a href="#privacy" className="min-h-[44px] inline-flex items-center hover:text-[#ffffff]">
            Privacy
          </a>
          <a href="#faq" className="min-h-[44px] inline-flex items-center hover:text-[#ffffff]">
            FAQ
          </a>
        </div>
      </footer>
    </div>
  )
}
