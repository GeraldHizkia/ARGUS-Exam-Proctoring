"use client"

import { InkPanel, Numeral } from "@/src/ui"
import type { ProctorSnapshot } from "@/src/proctor/types"

export interface TelemetryProps {
  snapshot: ProctorSnapshot
}

export function Telemetry({ snapshot }: TelemetryProps) {
  const incidentsColor = snapshot.totalIncidents >= 1 ? "text-[#ffb829]" : "text-[#ffffff]"
  const criticalColor = snapshot.criticalCount >= 1 ? "text-[#ff3b4e]" : "text-[#ffffff]"
  const peopleColor =
    snapshot.mode === "classroom"
      ? snapshot.people >= 1
        ? "text-[#2fd4a7]"
        : "text-[#ffffff]"
      : snapshot.people === 1
        ? "text-[#2fd4a7]"
        : snapshot.monitoring
          ? "text-[#ffb829]"
          : "text-[#ffffff]"
  const statusColor = snapshot.monitoring ? "text-[#2fd4a7]" : "text-[#9a9a9a]"

  return (
    <InkPanel as="section" data-testid="f-13-statistics" aria-labelledby="monitor-stats-heading">
      <h2
        id="monitor-stats-heading"
        className="text-[27px] font-normal leading-[1.1] tracking-[-0.02em] text-[#ffffff]"
      >
        Statistics
      </h2>

      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5">
        <div>
          <p className="text-[13px] font-medium text-[#9a9a9a]">Incidents</p>
          <Numeral
            data-testid="f-13-stat-incidents"
            value={snapshot.totalIncidents}
            className={`mt-1 ${incidentsColor}`}
          />
        </div>

        <div>
          <p className="text-[13px] font-medium text-[#9a9a9a]">Critical</p>
          <Numeral
            data-testid="f-13-stat-critical"
            value={snapshot.criticalCount}
            className={`mt-1 ${criticalColor}`}
          />
        </div>

        <div>
          <p className="text-[13px] font-medium text-[#9a9a9a]">People</p>
          <Numeral
            data-testid="f-13-stat-people"
            value={snapshot.people}
            className={`mt-1 ${peopleColor}`}
          />
        </div>

        <div>
          <p className="text-[13px] font-medium text-[#9a9a9a]">Status</p>
          <p
            data-testid="f-13-stat-status"
            className={`mt-3 text-[27px] font-normal leading-[1.1] ${statusColor}`}
          >
            {snapshot.monitoring ? "Active" : "Off"}
          </p>
        </div>
      </div>
    </InkPanel>
  )
}
