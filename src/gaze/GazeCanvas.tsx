"use client"

import { useEffect, useRef, useState } from "react"
import { PARTICLE_SPECTRUM } from "./engine/palette"
import {
  generateFaceMesh,
  generateMorphTargets,
  type MorphShape,
} from "./engine/points"
import { AdaptiveFrameGovernor } from "./engine/governor"
import type { Severity } from "@/src/proctor/types"

export type GazeMode = "hero" | "morph" | "orbit" | "ambient" | "static"

export interface GazeCanvasProps {
  mode: GazeMode
  morphTarget?: MorphShape
  tiltDeg?: number
  flashSeverity?: Severity | null
  flashToken?: number
  particleCount?: number
  opacity?: number
  paused?: boolean
  showPauseControl?: boolean
  onTogglePause?: () => void
  className?: string
}

const FLASH_COLOR: Record<Severity, string> = {
  info: "#a78bff",
  suspicious: "#ffb829",
  critical: "#ff3b4e",
}

function getDefaultCount(mode: GazeMode, width: number): number {
  if (mode === "ambient") return 120
  if (mode === "orbit") return 600
  if (width < 640) return 500
  if (width < 1024) return 900
  return 1600
}

export function GazeCanvas({
  mode,
  morphTarget = "phone",
  tiltDeg = 0,
  flashSeverity = null,
  flashToken = 0,
  particleCount,
  opacity,
  paused = false,
  showPauseControl = false,
  onTogglePause,
  className = "",
}: GazeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [internalPaused, setInternalPaused] = useState(false)
  const [disabledByGovernor, setDisabledByGovernor] = useState(false)

  const isPaused = paused || internalPaused
  const tiltRef = useRef(0)
  const lastTiltUpdateRef = useRef(0)
  const morphRef = useRef<MorphShape>(morphTarget)
  const morphProgressRef = useRef(1)
  const prevTargetsRef = useRef<Array<[number, number]> | null>(null)
  const flashUntilRef = useRef(0)
  const flashColorRef = useRef("#a78bff")
  const assemblyStartRef = useRef<number | null>(null)
  const skipAssemblyRef = useRef(false)
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  })

  // Throttle ambient tilt updates to 10Hz
  useEffect(() => {
    const now = performance.now()
    if (now - lastTiltUpdateRef.current >= 100) {
      lastTiltUpdateRef.current = now
      tiltRef.current = tiltDeg
    }
  }, [tiltDeg])

  // Trigger 600ms severity flash
  useEffect(() => {
    if (!flashToken || !flashSeverity) return
    flashUntilRef.current = performance.now() + 600
    flashColorRef.current = FLASH_COLOR[flashSeverity]
  }, [flashToken, flashSeverity])

  // Trigger 700ms morph cross-fade when target changes
  useEffect(() => {
    if (morphRef.current !== morphTarget) {
      morphRef.current = morphTarget
      morphProgressRef.current = 0
    }
  }, [morphTarget])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let visible = true
    let tabVisible = typeof document !== "undefined" ? !document.hidden : true

    const governor = new AdaptiveFrameGovernor({
      baseFps: mode === "ambient" ? 24 : 60,
      minFps: 12,
      degradeThresholdMs: mode === "ambient" ? 8 : 16,
      disableThresholdMs: mode === "ambient" ? 16 : 30,
    })

    let width = canvas.clientWidth || 640
    let height = canvas.clientHeight || 480
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = canvas.clientWidth || 640
      height = canvas.clientHeight || 480
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
    }
    resize()

    const count = particleCount ?? getDefaultCount(mode, width)
    const points = generateFaceMesh(count)
    const morphSets: Record<MorphShape | "orbit", Array<[number, number]>> = {
      phone: generateMorphTargets(count, "phone"),
      gadget: generateMorphTargets(count, "gadget"),
      headTurn: generateMorphTargets(count, "headTurn"),
      twoFaces: generateMorphTargets(count, "twoFaces"),
      orbit: generateMorphTargets(count, "orbit"),
    }

    if (!prevTargetsRef.current || prevTargetsRef.current.length !== count) {
      prevTargetsRef.current = points.map((p) => [p.tx, p.ty])
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 },
    )
    observer.observe(canvas)

    const onVisibility = () => {
      tabVisible = !document.hidden
    }
    document.addEventListener("visibilitychange", onVisibility)

    const onResize = () => resize()
    window.addEventListener("resize", onResize)

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      }
    }
    const onPointerLeave = () => {
      pointerRef.current.active = false
    }
    const onSkipAssembly = () => {
      skipAssemblyRef.current = true
    }

    if (mode === "hero" || mode === "morph") {
      canvas.addEventListener("pointermove", onPointerMove)
      canvas.addEventListener("pointerleave", onPointerLeave)
      canvas.addEventListener("click", onSkipAssembly)
    }

    const buckets: Array<Array<{ x: number; y: number; size: number; rot: number }>> =
      PARTICLE_SPECTRUM.map(() => [])

    const drawFrame = (now: number) => {
      const tStart = performance.now()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const cx = width / 2
      const cy = height / 2
      const scale = Math.min(width, height) * (mode === "ambient" ? 0.44 : 0.40)

      if (assemblyStartRef.current === null) {
        assemblyStartRef.current = now
      }
      const assemblyElapsed = now - assemblyStartRef.current
      const assemblyT =
        reducedMotion || skipAssemblyRef.current || mode !== "hero"
          ? 1
          : Math.min(1, assemblyElapsed / 1800)
      const easeAssembly = 1 - Math.pow(1 - assemblyT, 3)

      if (morphProgressRef.current < 1) {
        morphProgressRef.current = reducedMotion
          ? 1
          : Math.min(1, morphProgressRef.current + 1 / 42)
      }
      const morphEase = 1 - Math.pow(1 - morphProgressRef.current, 3)

      const activeMorphSet =
        mode === "orbit"
          ? morphSets.orbit
          : mode === "morph"
            ? morphSets[morphRef.current]
            : null

      const clampedTilt = Math.max(-35, Math.min(35, tiltRef.current))
      const parallaxX = mode === "ambient" ? (clampedTilt / 35) * 8 : 0

      // Eye cluster cursor tracking (max 12px)
      let eyeDx = 0
      let eyeDy = 0
      if (mode === "hero" && pointerRef.current.active && !reducedMotion) {
        const nx = Math.max(-1, Math.min(1, (pointerRef.current.x - cx) / Math.max(1, cx)))
        const ny = Math.max(-1, Math.min(1, (pointerRef.current.y - cy) / Math.max(1, cy)))
        eyeDx = nx * 12
        eyeDy = ny * 12
      }

      for (const b of buckets) b.length = 0

      const timeSec = reducedMotion ? 0 : now * 0.001
      const flashActive = mode === "ambient" && now < flashUntilRef.current

      if (mode === "orbit") {
        // Subtle device outline inside void
        ctx.save()
        ctx.strokeStyle = "rgba(255,255,255,0.12)"
        ctx.lineWidth = 1.25
        const fw = scale * 1.15
        const fh = scale * 0.85
        ctx.beginPath()
        ctx.roundRect(cx - fw / 2, cy - fh / 2, fw, fh, 18)
        ctx.stroke()
        ctx.restore()
      }

      for (let i = 0; i < points.length; i++) {
        const p = points[i]
        let baseX = p.tx
        let baseY = p.ty

        if (activeMorphSet) {
          const prev = prevTargetsRef.current![i]
          const next = activeMorphSet[i]
          if (mode === "orbit") {
            const orbitAngle = timeSec * 0.45 + p.phase
            const ox = next[0] * Math.cos(orbitAngle * 0.15) - next[1] * Math.sin(orbitAngle * 0.15)
            const oy = next[0] * Math.sin(orbitAngle * 0.15) + next[1] * Math.cos(orbitAngle * 0.15)
            baseX = Math.max(-0.50, Math.min(0.50, ox))
            baseY = Math.max(-0.36, Math.min(0.36, oy))
          } else {
            baseX = prev[0] + (next[0] - prev[0]) * morphEase
            baseY = prev[1] + (next[1] - prev[1]) * morphEase
            if (morphEase >= 0.999) {
              prev[0] = next[0]
              prev[1] = next[1]
            }
          }
        }

        const nx = p.sx + (baseX - p.sx) * easeAssembly
        const ny = p.sy + (baseY - p.sy) * easeAssembly

        const driftX = Math.sin(timeSec * 0.9 + p.phase) * p.amp * scale
        const driftY = Math.cos(timeSec * 0.7 + p.phase * 1.3) * p.amp * scale

        let px = cx + nx * scale + driftX + parallaxX
        let py = cy + ny * scale + driftY

        if (mode === "hero" && p.role === "eye") {
          px += eyeDx
          py += eyeDy
        }

        if (mode === "hero" && pointerRef.current.active && !reducedMotion) {
          const dx = px - pointerRef.current.x
          const dy = py - pointerRef.current.y
          const distSq = dx * dx + dy * dy
          const radius = 180
          if (distSq < radius * radius && distSq > 1) {
            const dist = Math.sqrt(distSq)
            const push = ((radius - dist) / radius) * 26
            px += (dx / dist) * push
            py += (dy / dist) * push
          }
        }

        buckets[p.colorIdx].push({
          x: px,
          y: py,
          size: p.size,
          rot: p.rot + timeSec * p.spin * 60,
        })
      }

      ctx.globalAlpha = opacity ?? (mode === "ambient" ? 0.09 : 0.86)
      ctx.lineWidth = mode === "ambient" ? 1 : 1.25

      for (let cIdx = 0; cIdx < buckets.length; cIdx++) {
        const list = buckets[cIdx]
        if (list.length === 0) continue
        ctx.strokeStyle = flashActive ? flashColorRef.current : PARTICLE_SPECTRUM[cIdx].color
        ctx.beginPath()
        for (let j = 0; j < list.length; j++) {
          const item = list[j]
          const r = item.size
          const a0 = item.rot
          const a1 = item.rot + 2.094395
          const a2 = item.rot + 4.18879
          ctx.moveTo(item.x + Math.cos(a0) * r, item.y + Math.sin(a0) * r)
          ctx.lineTo(item.x + Math.cos(a1) * r, item.y + Math.sin(a1) * r)
          ctx.lineTo(item.x + Math.cos(a2) * r, item.y + Math.sin(a2) * r)
          ctx.closePath()
        }
        ctx.stroke()
      }

      ctx.globalAlpha = 1
      const cost = performance.now() - tStart
      if (mode === "ambient") {
        const nextTier = governor.recordFrameCost(cost)
        if (nextTier === "off") {
          setDisabledByGovernor(true)
        }
      }
    }

    // Always draw at least one frame
    drawFrame(performance.now())

    if (reducedMotion || mode === "static" || isPaused) {
      return () => {
        observer.disconnect()
        document.removeEventListener("visibilitychange", onVisibility)
        window.removeEventListener("resize", onResize)
        canvas.removeEventListener("pointermove", onPointerMove)
        canvas.removeEventListener("pointerleave", onPointerLeave)
        canvas.removeEventListener("click", onSkipAssembly)
      }
    }

    let rafId = 0
    const tick = (now: number) => {
      if (visible && tabVisible && governor.currentTier !== "off") {
        if (governor.shouldRender(now)) {
          drawFrame(now)
        }
      }
      if (governor.currentTier !== "off") {
        rafId = requestAnimationFrame(tick)
      }
    }
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener("resize", onResize)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerleave", onPointerLeave)
      canvas.removeEventListener("click", onSkipAssembly)
    }
  }, [mode, particleCount, opacity, isPaused])

  if (disabledByGovernor) return null

  const handleToggle = () => {
    if (onTogglePause) onTogglePause()
    else setInternalPaused((p) => !p)
  }

  return (
    <div className={`relative w-full h-full ${className}`.trim()}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="w-full h-full block"
      />
      {showPauseControl && mode !== "static" && (
        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={isPaused}
          className="absolute bottom-3 right-3 z-10 min-h-[36px] px-3 py-1.5 rounded-full bg-[rgba(0,0,0,0.72)] border border-[rgba(255,255,255,0.16)] text-[12px] text-[#bdbdbd] hover:text-[#ffffff] transition-colors"
        >
          {isPaused ? "Resume motion" : "Pause motion"}
        </button>
      )}
    </div>
  )
}
