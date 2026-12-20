"use client"

import * as React from "react"
import { InkPanel, SeverityGlyph } from "@/src/ui"
import { CANONICAL_COPY } from "@/src/lib/brand"
import { formatSessionTime } from "@/src/proctor/exporters"
import type { Alert, Severity } from "@/src/proctor/types"

export interface AlertLogProps {
  incidents: Alert[]
}

type FilterMode = "all" | "suspicious" | "critical"

const SEVERITY_WORD: Record<Severity, string> = {
  info: "INFO",
  suspicious: "SUSPICIOUS",
  critical: "CRITICAL",
}

const SEVERITY_TEXT_COLOR: Record<Severity, string> = {
  info: "text-[#a78bff]",
  suspicious: "text-[#ffb829]",
  critical: "text-[#ff3b4e]",
}

export function AlertLog({ incidents }: AlertLogProps) {
  const [filter, setFilter] = React.useState<FilterMode>("all")
  const [showAll, setShowAll] = React.useState(false)

  const filtered = React.useMemo(() => {
    if (filter === "all") return incidents
    return incidents.filter((item) => item.severity === filter)
  }, [incidents, filter])

  const visibleRows = showAll ? filtered : filtered.slice(0, 500)
  const latestCritical = incidents.find((item) => item.severity === "critical")

  return (
    <InkPanel as="section" data-testid="f-14-alert-log" aria-labelledby="monitor-log-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2
            id="monitor-log-heading"
            className="text-[27px] font-normal leading-[1.1] tracking-[-0.02em] text-[#ffffff]"
          >
            Alert Log
          </h2>
          <span className="text-[13px] text-[#9a9a9a] tabular-nums">{incidents.length}</span>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Filter alert log">
          {(["all", "suspicious", "critical"] as const).map((mode) => {
            const active = filter === mode
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(mode)}
                className={`min-h-[32px] px-3 rounded-full text-[12px] font-medium capitalize transition-colors ${
                  active
                    ? "bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.16)] text-[#ffffff]"
                    : "border border-transparent text-[#9a9a9a] hover:text-[#ffffff]"
                }`}
              >
                {mode}
              </button>
            )
          })}
        </div>
      </div>

      {/* Off-screen assertive announcer for critical rows */}
      <div className="sr-only" aria-live="assertive">
        {latestCritical ? `Critical flag: ${latestCritical.message}` : ""}
      </div>

      <div
        role="log"
        aria-live="polite"
        className="mt-4 max-h-[360px] overflow-y-auto argus-scroll divide-y divide-[rgba(255,255,255,0.08)]"
      >
        {visibleRows.length === 0 ? (
          <div className="py-10 text-center">
            <svg
              width={56}
              height={32}
              viewBox="0 0 56 32"
              fill="none"
              aria-hidden="true"
              className="mx-auto mb-3 text-[#9a9a9a]"
            >
              <path d="M8 22L12 15L16 22H8Z" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
              <path d="M22 10L25 5L28 10H22Z" stroke="#8052ff" strokeOpacity="0.7" strokeWidth="1.2" />
              <path d="M35 20L38 14L41 20H35Z" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
              <path d="M46 13L48.5 8.5L51 13H46Z" stroke="#2fd4a7" strokeOpacity="0.65" strokeWidth="1.2" />
              <path d="M18 26L20 22L22 26H18Z" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.2" />
            </svg>
            <p className="text-[15px] font-light text-[#bdbdbd]">{CANONICAL_COPY.emptyLog}</p>
          </div>
        ) : (
          visibleRows.map((alert) => {
            const rowHighlight =
              alert.severity === "critical"
                ? "bg-[rgba(255,59,78,0.14)] border-l-2 border-l-[#ff3b4e] pl-3 pr-2"
                : alert.severity === "suspicious"
                  ? "bg-[rgba(255,184,41,0.12)] border-l-2 border-l-[#ffb829] pl-3 pr-2"
                  : "px-1"

            return (
              <div
                key={alert.id}
                data-testid="f-14-alert-row"
                className={`py-[14px] flex items-start justify-between gap-3 argus-alert-enter ${rowHighlight}`}
              >
                <div className="min-w-0 flex items-start gap-2.5">
                  <SeverityGlyph severity={alert.severity} size={14} className="mt-0.5" />
                  <div className="min-w-0">
                    <span
                      className={`mr-2 text-[12px] font-semibold uppercase tracking-[0.02em] ${SEVERITY_TEXT_COLOR[alert.severity]}`}
                    >
                      {SEVERITY_WORD[alert.severity]}
                    </span>
                    <span className="text-[15px] font-light text-[#ffffff] leading-[1.45] break-words">
                      {alert.message}
                    </span>
                  </div>
                </div>
                <time className="shrink-0 text-[12px] text-[#9a9a9a] tabular-nums">
                  {formatSessionTime(new Date(alert.at))}
                </time>
              </div>
            )
          })
        )}

        {!showAll && filtered.length > 500 && (
          <div className="pt-3 text-center">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="text-[13px] text-[#a78bff] hover:text-[#ffffff] py-2 px-3"
            >
              Show {filtered.length - 500} older incidents
            </button>
          </div>
        )}
      </div>
    </InkPanel>
  )
}
