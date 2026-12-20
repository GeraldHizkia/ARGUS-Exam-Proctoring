"use client"

import Link from "next/link"
import { FileSpreadsheet, FileText } from "lucide-react"
import { Button, Chip, Logo, Tabs } from "@/src/ui"
import { formatSessionTime } from "@/src/proctor/exporters"
import type { ProctorActions, ProctorSnapshot } from "@/src/proctor/types"

export interface TopBarProps {
  snapshot: ProctorSnapshot
  actions: ProctorActions
  activeTab?: "monitor" | "history"
  isDemo?: boolean
}

export function TopBar({
  snapshot,
  actions,
  activeTab = "monitor",
  isDemo = false,
}: TopBarProps) {
  const stateTone =
    snapshot.overallStatus === "cheating"
      ? "critical"
      : snapshot.overallStatus === "suspicious"
        ? "caution"
        : "safe"

  const stateGlyph =
    snapshot.overallStatus === "cheating"
      ? "critical"
      : snapshot.overallStatus === "suspicious"
        ? "suspicious"
        : "info"

  const HeaderTag = isDemo ? "div" : "header"

  return (
    <HeaderTag className="w-full border-b border-[rgba(255,255,255,0.08)] bg-[#000000]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2 min-h-[56px] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="min-h-[44px] inline-flex items-center rounded-full px-1">
            <Logo />
          </Link>
          {!isDemo && (
            <Tabs
              items={[
                { id: "monitor", label: "Monitor", href: "/monitor", active: activeTab === "monitor" },
                { id: "history", label: "History", href: "/history", active: activeTab === "history" },
              ]}
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2" role="status" aria-live="polite">
          <Chip
            data-testid="f-01-models-status"
            tone={snapshot.modelsReady ? "safe" : "ash"}
            dot={snapshot.modelsReady}
            glyph={snapshot.modelsReady ? undefined : "neutral"}
            spinningGlyph={!snapshot.modelsReady}
          >
            {snapshot.modelLoadingStatus}
          </Chip>

          <Chip
            data-testid="f-02-state-chip"
            tone={stateTone}
            glyph={stateGlyph}
          >
            {snapshot.stateLabel}
          </Chip>

          {snapshot.studentName && (
            <Chip data-testid="f-26-student-chip" tone="iris" glyph="info">
              {snapshot.studentName}
            </Chip>
          )}

          {snapshot.invigilatorName && (
            <Chip data-testid="f-26-invigilator-chip" tone="iris" glyph="info">
              {snapshot.invigilatorName}
            </Chip>
          )}

          {snapshot.startedAt && (
            <Chip data-testid="f-04-session-started" tone="ink">
              Session started {formatSessionTime(new Date(snapshot.startedAt))}
            </Chip>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            data-testid="f-05-topbar-excel"
            onClick={actions.exportExcel}
            className="text-[12px] px-3"
          >
            <FileSpreadsheet size={16} strokeWidth={1.5} aria-hidden="true" />
            Export Excel
          </Button>
          <Button
            variant="ghost"
            data-testid="f-06-topbar-pdf"
            onClick={actions.exportPdf}
            className="text-[12px] px-3"
          >
            <FileText size={16} strokeWidth={1.5} aria-hidden="true" />
            Download PDF
          </Button>
        </div>
      </div>
    </HeaderTag>
  )
}
