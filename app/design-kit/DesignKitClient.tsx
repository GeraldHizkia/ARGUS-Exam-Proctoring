"use client"

import { useState } from "react"
import { Volume2, VolumeX, Camera, Play, Square, FileSpreadsheet, FileText } from "lucide-react"
import {
  Accordion,
  ArcGauge,
  Button,
  Chip,
  Dialog,
  InkPanel,
  Logo,
  Numeral,
  SeverityGlyph,
  Tabs,
  Timeline,
  Toast,
} from "@/src/ui"
import { LazyGazeCanvas, type MorphShape } from "@/src/gaze"

export function DesignKitClient() {
  const [soundOn, setSoundOn] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [toastOpen, setToastOpen] = useState(false)
  const [count, setCount] = useState(1)
  const [angle, setAngle] = useState(-1.8)
  const [morphShape, setMorphShape] = useState<MorphShape>("phone")

  const baseTime = 1765872128000

  return (
    <div className="min-h-screen bg-[#000000] text-[#ffffff]">
      <header className="border-b border-[rgba(255,255,255,0.08)]">
        <div className="max-w-[1600px] mx-auto px-6 h-14 flex items-center justify-between gap-4">
          <Logo />
          <Tabs
            items={[
              { id: "monitor", label: "Monitor", active: true, onClick: () => {} },
              { id: "history", label: "History", active: false, onClick: () => {} },
            ]}
          />
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-6 py-12 space-y-12">
        <section>
          <h1 className="text-[48px] font-normal leading-[1.1] tracking-[-0.035em]">
            Argus Design Kit
          </h1>
          <p className="mt-3 text-[15px] font-light text-[#bdbdbd] max-w-[62ch]">
            Dev-only primitive gallery verifying contrast, states, keyboard focus, and flat Ink surfaces.
          </p>
        </section>

        <section aria-labelledby="dk-buttons" className="space-y-4">
          <h2 id="dk-buttons" className="text-[27px] font-normal">
            Buttons
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">
              <Play size={16} aria-hidden="true" />
              Start monitoring
            </Button>
            <Button variant="destructive">
              <Square size={16} aria-hidden="true" />
              Stop monitoring
            </Button>
            <Button variant="outline" onClick={() => setDialogOpen(true)}>
              Open dialog
            </Button>
            <Button variant="ghost" onClick={() => setToastOpen(true)}>
              Trigger toast
            </Button>
            <Button variant="stage-outline">
              <Camera size={16} aria-hidden="true" />
              Capture
            </Button>
            <Button
              variant="icon"
              pressed={soundOn}
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? "Mute alert sound" : "Enable alert sound"}
            >
              {soundOn ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
            </Button>
            <Button variant="outline">
              <FileSpreadsheet size={16} aria-hidden="true" />
              Excel
            </Button>
            <Button variant="outline">
              <FileText size={16} aria-hidden="true" />
              PDF
            </Button>
          </div>
        </section>

        <section aria-labelledby="dk-chips" className="space-y-4">
          <h2 id="dk-chips" className="text-[27px] font-normal">
            Chips and Severity Glyphs
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <Chip tone="ash" glyph="neutral" spinningGlyph>
              Loading detection models
            </Chip>
            <Chip tone="safe" dot>
              All models loaded
            </Chip>
            <Chip tone="safe" dot pulseDot>
              LIVE MONITORING
            </Chip>
            <Chip tone="caution" glyph="suspicious">
              SUSPICIOUS
            </Chip>
            <Chip tone="critical" glyph="critical">
              CRITICAL
            </Chip>
            <Chip tone="iris" glyph="info">
              HGG
            </Chip>
            <Chip tone="iris" glyph="info">
              SJAHD
            </Chip>
            <Chip tone="ink">Session started 08.02.08</Chip>
          </div>
          <div className="flex items-center gap-6 pt-2 text-[13px] text-[#bdbdbd]">
            <span className="inline-flex items-center gap-2">
              <SeverityGlyph severity="info" /> INFO
            </span>
            <span className="inline-flex items-center gap-2">
              <SeverityGlyph severity="suspicious" /> SUSPICIOUS
            </span>
            <span className="inline-flex items-center gap-2">
              <SeverityGlyph severity="critical" /> CRITICAL
            </span>
          </div>
        </section>

        <section aria-labelledby="dk-panels" className="space-y-4">
          <h2 id="dk-panels" className="text-[27px] font-normal">
            Ink Panels and Halos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <InkPanel halo="none">
              <p className="text-[13px] font-medium text-[#9a9a9a]">Standby</p>
              <Numeral value={0} className="mt-2" />
            </InkPanel>
            <InkPanel halo="safe">
              <p className="text-[13px] font-medium text-[#9a9a9a]">Normal</p>
              <Numeral value={count} className="mt-2 text-[#2fd4a7]" />
            </InkPanel>
            <InkPanel halo="caution">
              <p className="text-[13px] font-medium text-[#9a9a9a]">Suspicious</p>
              <Numeral value={2} className="mt-2 text-[#ffb829]" />
            </InkPanel>
            <InkPanel halo="critical">
              <p className="text-[13px] font-medium text-[#9a9a9a]">Critical</p>
              <Numeral value={3} className="mt-2 text-[#ff3b4e]" />
            </InkPanel>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button variant="outline" onClick={() => setCount((c) => c + 1)}>
              Roll numeral
            </Button>
            <div className="inline-flex items-center gap-4 rounded-[12px] bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] px-4 py-2">
              <div>
                <p className="text-[13px] font-medium text-[#2fd4a7]">
                  {Math.abs(angle) > 12 ? "TURNING" : "NORMAL"}
                </p>
                <p className="text-[12px] text-[#9a9a9a] tabular-nums">
                  Angle: {angle.toFixed(1)} degrees
                </p>
              </div>
              <ArcGauge angleDeg={angle} />
              <Button variant="ghost" onClick={() => setAngle((a) => (a > 0 ? -18.5 : 22.0))}>
                Tilt
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="dk-timeline" className="space-y-4">
          <h2 id="dk-timeline" className="text-[27px] font-normal">
            Timeline
          </h2>
          <InkPanel>
            <Timeline
              startAt={baseTime}
              endAt={baseTime + 52 * 60 * 1000}
              markers={[
                { id: "m1", at: baseTime + 6 * 60 * 1000, severity: "info", message: "Session started" },
                { id: "m2", at: baseTime + 20 * 60 * 1000, severity: "suspicious", message: "SUSPICIOUS: Head turned RIGHT for 30+ seconds" },
                { id: "m3", at: baseTime + 21 * 60 * 1000, severity: "critical", message: "PROHIBITED: MOBILE PHONE detected (84% confidence)" },
                { id: "m4", at: baseTime + 42 * 60 * 1000, severity: "critical", message: "WARNING: 2 people detected in exam area" },
              ]}
            />
          </InkPanel>
        </section>

        <section aria-labelledby="dk-accordion" className="space-y-4">
          <h2 id="dk-accordion" className="text-[27px] font-normal">
            Accordion
          </h2>
          <Accordion
            items={[
              {
                id: "q1",
                question: "Does video leave this device?",
                answer: "No. Video frames stay in browser memory during monitoring.",
              },
              {
                id: "q2",
                question: "Can automated flags be wrong?",
                answer: "Yes. Every flag carries a timestamp and optional capture so a human reviewer decides.",
              },
            ]}
          />
        </section>

        <section aria-labelledby="dk-gaze" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="dk-gaze" className="text-[27px] font-normal">
              Gaze Constellation Engine
            </h2>
            <div className="flex flex-wrap gap-2">
              {(["phone", "gadget", "headTurn", "twoFaces"] as const).map((shape) => (
                <Button
                  key={shape}
                  variant={morphShape === shape ? "primary" : "outline"}
                  onClick={() => setMorphShape(shape)}
                >
                  {shape}
                </Button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InkPanel padding="none" className="h-80">
              <LazyGazeCanvas mode="hero" showPauseControl />
            </InkPanel>
            <InkPanel padding="none" className="h-80">
              <LazyGazeCanvas mode="morph" morphTarget={morphShape} />
            </InkPanel>
          </div>
        </section>
      </main>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Start exam session"
        description="Keyboard Escape or backdrop click closes this dialog."
      >
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDialogOpen(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => setDialogOpen(false)}>
            Confirm
          </Button>
        </div>
      </Dialog>

      <Toast
        open={toastOpen}
        message="Log cleared"
        actionLabel="Undo"
        onAction={() => setToastOpen(false)}
        onClose={() => setToastOpen(false)}
      />
    </div>
  )
}
