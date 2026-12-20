"use client"

export interface NumeralProps {
  value: number | string
  className?: string
  "data-testid"?: string
}

export function Numeral({ value, className = "", "data-testid": testId }: NumeralProps) {
  return (
    <span
      key={String(value)}
      data-testid={testId}
      className={`inline-block text-[clamp(44px,6vw,78px)] font-normal leading-[1.05] tracking-[-0.04em] tabular-nums argus-numeral-roll ${className}`.trim()}
    >
      {value}
    </span>
  )
}
