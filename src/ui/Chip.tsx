import * as React from "react"
import { SeverityGlyph } from "./SeverityGlyph"
import type { Severity } from "@/src/proctor/types"

export type ChipTone = "ash" | "safe" | "caution" | "critical" | "iris" | "ink"

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: ChipTone
  dot?: boolean
  pulseDot?: boolean
  glyph?: Severity | "neutral"
  spinningGlyph?: boolean
}

const TONE_CLASSES: Record<ChipTone, string> = {
  ash: "bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] text-[#9a9a9a]",
  ink: "bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] text-[#bdbdbd]",
  safe: "bg-[rgba(47,212,167,0.10)] border border-[rgba(47,212,167,0.22)] text-[#2fd4a7]",
  caution: "bg-[rgba(255,184,41,0.12)] border border-[rgba(255,184,41,0.26)] text-[#ffb829]",
  critical: "bg-[rgba(255,59,78,0.14)] border border-[rgba(255,59,78,0.34)] text-[#ff3b4e]",
  iris: "bg-[rgba(128,82,255,0.14)] border border-[rgba(167,139,255,0.26)] text-[#a78bff]",
}

const DOT_COLORS: Record<ChipTone, string> = {
  ash: "#9a9a9a",
  ink: "#bdbdbd",
  safe: "#2fd4a7",
  caution: "#ffb829",
  critical: "#ff3b4e",
  iris: "#a78bff",
}

export function Chip({
  tone = "ash",
  dot = false,
  pulseDot = false,
  glyph,
  spinningGlyph = false,
  className = "",
  children,
  ...rest
}: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 min-h-[28px] px-3 py-1 rounded-full text-[13px] font-medium leading-[1.3] transition-colors duration-[400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${TONE_CLASSES[tone]} ${className}`.trim()}
      {...rest}
    >
      {glyph && (
        <SeverityGlyph severity={glyph} size={12} spinning={spinningGlyph} />
      )}
      {dot && !glyph && (
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${pulseDot ? "argus-live-dot" : ""}`}
          style={{ backgroundColor: DOT_COLORS[tone] }}
        />
      )}
      {children}
    </span>
  )
}
