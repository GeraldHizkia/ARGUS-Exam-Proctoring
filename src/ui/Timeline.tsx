"use client"

import * as React from "react"
import { SeverityGlyph } from "./SeverityGlyph"
import type { Severity } from "@/src/proctor/types"

export interface TimelineMarker {
  id: string
  at: number
  severity: Severity
  message: string
}

export interface TimelineProps {
  startAt: number
  endAt: number
  markers: TimelineMarker[]
  onSelectMarker?: (markerId: string) => void
  compact?: boolean
  className?: string
}

interface Cluster {
  id: string
  pct: number
  severity: Severity
  items: TimelineMarker[]
}

const SEVERITY_RANK: Record<Severity, number> = {
  info: 1,
  suspicious: 2,
  critical: 3,
}

function formatClock(ms: number): string {
  const d = new Date(ms)
  const hh = String(d.getHours()).padStart(2, "0")
  const mm = String(d.getMinutes()).padStart(2, "0")
  const ss = String(d.getSeconds()).padStart(2, "0")
  return `${hh}.${mm}.${ss}`
}

export function Timeline({
  startAt,
  endAt,
  markers,
  onSelectMarker,
  compact = false,
  className = "",
}: TimelineProps) {
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const btnRefs = React.useRef<Array<HTMLButtonElement | null>>([])

  const span = Math.max(1000, endAt - startAt)
  const clusters = React.useMemo<Cluster[]>(() => {
    const sorted = [...markers].sort((a, b) => a.at - b.at)
    const thresholdPct = compact ? 9 : 2.5
    const result: Cluster[] = []
    for (const m of sorted) {
      const pct = Math.max(0, Math.min(100, ((m.at - startAt) / span) * 100))
      const last = result[result.length - 1]
      if (last && Math.abs(pct - last.pct) <= thresholdPct) {
        last.items.push(m)
        if (SEVERITY_RANK[m.severity] > SEVERITY_RANK[last.severity]) {
          last.severity = m.severity
        }
      } else {
        result.push({
          id: m.id,
          pct,
          severity: m.severity,
          items: [m],
        })
      }
    }
    return result
  }, [markers, startAt, span, compact])

  if (compact) {
    return (
      <div className={`relative w-[160px] h-7 flex items-center ${className}`.trim()} aria-hidden="true">
        <div className="w-full h-px bg-[rgba(255,255,255,0.16)]" />
        {clusters.map((c) => (
          <span
            key={c.id}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
            style={{ left: `${c.pct}%` }}
          >
            <SeverityGlyph severity={c.severity} size={10} />
          </span>
        ))}
      </div>
    )
  }

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
    frac,
    label: formatClock(startAt + span * frac),
  }))

  return (
    <div className={`relative w-full pt-8 pb-6 ${className}`.trim()}>
      <div className="relative h-10 flex items-center">
        <div className="w-full h-px bg-[rgba(255,255,255,0.16)]" />
        {clusters.map((c, idx) => {
          const isActive = focusedId === c.id
          const lead = c.items[0]
          const count = c.items.length
          return (
            <div
              key={c.id}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
              style={{ left: `${c.pct}%` }}
            >
              <button
                ref={(el) => {
                  btnRefs.current[idx] = el
                }}
                type="button"
                aria-label={`${count > 1 ? `${count} incidents` : lead.severity.toUpperCase()}: ${lead.message} at ${formatClock(lead.at)}`}
                onMouseEnter={() => setFocusedId(c.id)}
                onMouseLeave={() => setFocusedId((cur) => (cur === c.id ? null : cur))}
                onFocus={() => setFocusedId(c.id)}
                onBlur={() => setFocusedId((cur) => (cur === c.id ? null : cur))}
                onClick={() => onSelectMarker?.(lead.id)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") {
                    e.preventDefault()
                    btnRefs.current[Math.min(clusters.length - 1, idx + 1)]?.focus()
                  } else if (e.key === "ArrowLeft") {
                    e.preventDefault()
                    btnRefs.current[Math.max(0, idx - 1)]?.focus()
                  }
                }}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[rgba(255,255,255,0.055)] transition-colors"
              >
                {count > 1 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(0,0,0,0.88)] border border-[rgba(255,255,255,0.18)] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#ffffff]">
                    <SeverityGlyph severity={c.severity} size={11} />
                    {count}
                  </span>
                ) : (
                  <SeverityGlyph severity={c.severity} size={14} />
                )}
              </button>

              {isActive && (
                <div
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 z-30 w-64 rounded-[12px] bg-[#0b0b0d] border border-[rgba(255,255,255,0.16)] p-3 text-left"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.02em] font-semibold">
                    <span
                      className={
                        c.severity === "critical"
                          ? "text-[#ff3b4e]"
                          : c.severity === "suspicious"
                            ? "text-[#ffb829]"
                            : "text-[#a78bff]"
                      }
                    >
                      {c.severity} {count > 1 ? `(${count})` : ""}
                    </span>
                    <span className="text-[#9a9a9a] tabular-nums">{formatClock(lead.at)}</span>
                  </div>
                  <p className="mt-1 text-[13px] font-light text-[#ffffff] leading-snug">
                    {lead.message}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-2 flex items-center justify-between text-[12px] text-[#9a9a9a] tabular-nums">
        {ticks.map((t, i) => (
          <span key={i}>{t.label}</span>
        ))}
      </div>
    </div>
  )
}
