import type { Severity } from "@/src/proctor/types"

export interface SeverityGlyphProps {
  severity: Severity | "neutral"
  size?: number
  spinning?: boolean
  className?: string
}

const COLOR_MAP: Record<Severity | "neutral", string> = {
  info: "#a78bff",
  suspicious: "#ffb829",
  critical: "#ff3b4e",
  neutral: "#9a9a9a",
}

export function SeverityGlyph({
  severity,
  size = 14,
  spinning = false,
  className = "",
}: SeverityGlyphProps) {
  const color = COLOR_MAP[severity]

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${spinning ? "animate-[argus-spin_1.2s_linear_infinite]" : ""} ${className}`}
    >
      <path
        d="M8 2.2L14.2 13.4H1.8L8 2.2Z"
        fill={severity === "critical" ? color : "none"}
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {severity === "suspicious" && <circle cx="8" cy="10" r="1.5" fill={color} />}
    </svg>
  )
}
