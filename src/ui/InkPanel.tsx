import * as React from "react"

export type HaloTone = "none" | "safe" | "caution" | "critical"

export interface InkPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  halo?: HaloTone
  padding?: "none" | "md"
  as?: "div" | "section" | "aside"
}

const HALO_CLASS: Record<HaloTone, string> = {
  none: "border border-[rgba(255,255,255,0.08)]",
  safe: "argus-halo-safe",
  caution: "argus-halo-caution",
  critical: "argus-halo-critical",
}

export function InkPanel({
  halo = "none",
  padding = "md",
  as: Tag = "div",
  className = "",
  children,
  ...rest
}: InkPanelProps) {
  const padClass = padding === "none" ? "p-0 overflow-hidden" : "p-6 sm:p-[28px]"

  return (
    <Tag
      className={`bg-[rgba(255,255,255,0.03)] rounded-[24px] transition-[box-shadow,border-color] duration-[400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${HALO_CLASS[halo]} ${padClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Tag>
  )
}
