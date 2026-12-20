"use client"

import { Chip, InkPanel } from "@/src/ui"
import type { TrackedPerson } from "@/src/proctor/types"

export interface ClassroomRosterProps {
  people: TrackedPerson[]
  monitoring: boolean
}

export function ClassroomRoster({ people, monitoring }: ClassroomRosterProps) {
  return (
    <InkPanel as="section" aria-labelledby="classroom-roster-heading">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="classroom-roster-heading"
          className="text-[20px] font-normal leading-[1.2] tracking-[-0.015em] text-[#ffffff]"
        >
          Tracked seats
        </h2>
        <span className="text-[12px] text-[#9a9a9a] tabular-nums">
          {people.length} active
        </span>
      </div>

      {people.length === 0 ? (
        <p className="mt-4 text-[13px] font-light text-[#9a9a9a]">
          {monitoring
            ? "Scanning wide frame for examinees..."
            : "Start a classroom session to track 10–20 seats."}
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
          {people.map((p) => {
            const tone =
              p.status === "critical"
                ? "critical"
                : p.status === "suspicious"
                  ? "caution"
                  : "safe"
            const statusText =
              p.status === "critical"
                ? `${p.criticalCount} critical`
                : p.status === "suspicious"
                  ? "Looking away"
                  : "Clear"

            return (
              <li
                key={p.id}
                className="rounded-[10px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] px-3 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-[#ffffff]">
                    {p.label}
                  </p>
                  <p className="truncate text-[11px] text-[#9a9a9a] tabular-nums">
                    {p.studentId ?? p.id}
                    {p.lastEvent ? ` · ${p.lastEvent}` : ""}
                  </p>
                </div>
                <Chip tone={tone} className="shrink-0">
                  {statusText}
                </Chip>
              </li>
            )
          })}
        </ul>
      )}
    </InkPanel>
  )
}
