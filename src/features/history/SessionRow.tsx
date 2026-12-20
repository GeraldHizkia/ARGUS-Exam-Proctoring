"use client"

import Link from "next/link"
import { Chip, SeverityGlyph, Timeline, type TimelineMarker } from "@/src/ui"
import type { SessionRecord } from "@/src/session"

export interface SessionRowProps {
  session: SessionRecord
  markers: TimelineMarker[]
}

function formatDayLabel(ms: number): string {
  return new Date(ms).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
}

function formatClockShort(ms: number): string {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`
}

export function SessionRow({ session, markers }: SessionRowProps) {
  const endAt = session.endedAt ?? session.startedAt + (session.durationMs ?? 0)
  const durationMin = Math.max(1, Math.round((endAt - session.startedAt) / 60000))

  return (
    <Link
      href={`/history/${session.id}`}
      data-testid="history-session-row"
      className="group block py-6 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-[12px] transition-colors duration-[240ms] hover:bg-[rgba(255,255,255,0.055)]"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="min-w-[200px]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[27px] font-normal leading-[1.1] tracking-[-0.02em] text-[#ffffff]">
              {formatDayLabel(session.startedAt)}
            </span>
            {session.mode === "classroom" && (
              <Chip tone="iris" glyph="info">
                Classroom
              </Chip>
            )}
            {session.status === "interrupted" && (
              <Chip tone="caution" glyph="suspicious">
                Interrupted
              </Chip>
            )}
          </div>
          <p className="mt-1.5 text-[12px] text-[#9a9a9a] tabular-nums">
            {formatClockShort(session.startedAt)} to {formatClockShort(endAt)}
            {session.roomName
              ? ` · ${session.roomName}`
              : session.studentName
                ? ` · ${session.studentName}`
                : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#bdbdbd] tabular-nums">
          <span>{durationMin} min</span>
          <span>
            peak {session.peakPeople} {session.peakPeople === 1 ? "person" : "people"}
          </span>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <SeverityGlyph severity="info" size={12} />
              <span>{session.counts.info}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <SeverityGlyph severity="suspicious" size={12} />
              <span>{session.counts.suspicious}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <SeverityGlyph severity="critical" size={12} />
              <span>{session.counts.critical}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-5">
          <Timeline
            compact
            startAt={session.startedAt}
            endAt={Math.max(endAt, session.startedAt + 1000)}
            markers={markers}
          />
          <span className="text-[13px] font-semibold uppercase tracking-[0.025em] text-[#9a9a9a] group-hover:text-[#ffffff] transition-colors">
            Open report
          </span>
        </div>
      </div>
    </Link>
  )
}
