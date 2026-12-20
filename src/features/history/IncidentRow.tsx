"use client"

import * as React from "react"
import { SeverityGlyph } from "@/src/ui"
import { formatSessionTime } from "@/src/proctor/exporters"
import type { CaptureRecord, IncidentRecord, Verdict } from "@/src/session"
import { VerdictControl } from "./VerdictControl"

export interface IncidentRowProps {
  incident: IncidentRecord
  capture?: CaptureRecord
  highlighted?: boolean
  onVerdictChange: (id: string, verdict: Verdict) => void
  onNoteChange: (id: string, note: string) => void
}

export function IncidentRow({
  incident,
  capture,
  highlighted = false,
  onVerdictChange,
  onNoteChange,
}: IncidentRowProps) {
  const [note, setNote] = React.useState(incident.note ?? "")
  const [thumbUrl, setThumbUrl] = React.useState<string | null>(null)
  const noteId = React.useId()

  React.useEffect(() => {
    if (!capture) return
    const url = URL.createObjectURL(capture.blob)
    setThumbUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [capture])

  const severityColor =
    incident.severity === "critical"
      ? "text-[#ff3b4e]"
      : incident.severity === "suspicious"
        ? "text-[#ffb829]"
        : "text-[#a78bff]"

  return (
    <article
      id={`incident-${incident.id}`}
      className={`py-5 px-3 sm:px-4 rounded-[12px] transition-colors duration-300 ${
        highlighted ? "bg-[rgba(128,82,255,0.16)]" : ""
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <SeverityGlyph severity={incident.severity} size={14} className="mt-1" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`text-[12px] font-semibold uppercase tracking-[0.02em] ${severityColor}`}>
                {incident.severity}
              </span>
              <time className="text-[12px] text-[#9a9a9a] tabular-nums">
                {formatSessionTime(new Date(incident.at))}
              </time>
            </div>
            <p className="mt-1 text-[15px] font-light text-[#ffffff] leading-[1.5]">
              {incident.message}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          {thumbUrl && (
            <img
              src={thumbUrl}
              alt={`Captured frame at ${formatSessionTime(new Date(incident.at))}`}
              width={96}
              height={64}
              className="w-[96px] h-[64px] object-cover rounded-[12px] border border-[rgba(255,255,255,0.12)]"
            />
          )}
          <VerdictControl
            value={incident.verdict}
            onChange={(v) => onVerdictChange(incident.id, v)}
          />
        </div>
      </div>

      <div className="mt-3 pl-6">
        <label htmlFor={noteId} className="sr-only">
          Reviewer note
        </label>
        <textarea
          id={noteId}
          rows={2}
          value={note}
          onChange={(e) => {
            setNote(e.target.value)
            onNoteChange(incident.id, e.target.value)
          }}
          placeholder="Add reviewer note (saved automatically on this device)..."
          className="w-full rounded-[12px] bg-[#000000] border border-[rgba(255,255,255,0.08)] focus:border-[#8052ff] focus:outline-none px-3.5 py-2 text-[14px] font-light text-[#ffffff] placeholder:text-[#9a9a9a]"
        />
      </div>
    </article>
  )
}
