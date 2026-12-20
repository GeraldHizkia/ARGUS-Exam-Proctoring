"use client"

import type { Verdict } from "@/src/session"

export interface VerdictControlProps {
  value: Verdict
  onChange: (verdict: Verdict) => void
}

const OPTIONS: Array<{ value: Verdict; label: string }> = [
  { value: "needs-review", label: "Needs review" },
  { value: "cleared", label: "Cleared" },
  { value: "confirmed", label: "Confirmed" },
]

export function VerdictControl({ value, onChange }: VerdictControlProps) {
  return (
    <div
      role="group"
      aria-label="Reviewer verdict"
      className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.12)] p-1"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.value
        const activeStyle =
          opt.value === "confirmed"
            ? "bg-[rgba(255,59,78,0.18)] text-[#ff3b4e] border-[rgba(255,59,78,0.4)]"
            : opt.value === "cleared"
              ? "bg-[rgba(47,212,167,0.16)] text-[#2fd4a7] border-[rgba(47,212,167,0.35)]"
              : "bg-[rgba(255,184,41,0.14)] text-[#ffb829] border-[rgba(255,184,41,0.35)]"

        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`min-h-[36px] px-3 rounded-full text-[12px] font-medium border transition-colors ${
              active
                ? activeStyle
                : "border-transparent text-[#9a9a9a] hover:text-[#ffffff]"
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
