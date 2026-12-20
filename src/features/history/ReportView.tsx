"use client"

import * as React from "react"
import Link from "next/link"
import { FileSpreadsheet, FileText } from "lucide-react"
import { Button, Chip, InkPanel, Timeline, Toast } from "@/src/ui"
import {
  buildSessionSummaryText,
  exportSessionDetailToExcel,
  exportSessionDetailToPDF,
  getSessionDetail,
  setIncidentNote,
  setIncidentVerdict,
  type SessionDetail,
  type Verdict,
} from "@/src/session"
import { HistoryShell } from "./HistoryShell"
import { IncidentRow } from "./IncidentRow"

export function ReportView({ sessionId }: { sessionId: string }) {
  const [detail, setDetail] = React.useState<SessionDetail | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [highlightedId, setHighlightedId] = React.useState<string | null>(null)
  const [toastMsg, setToastMsg] = React.useState("")
  const [toastOpen, setToastOpen] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    getSessionDetail(sessionId)
      .then((res) => {
        if (!cancelled) {
          setDetail(res)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [sessionId])

  const handleVerdict = async (id: string, verdict: Verdict) => {
    await setIncidentVerdict(id, verdict)
    setDetail((cur) =>
      cur
        ? {
            ...cur,
            incidents: cur.incidents.map((inc) =>
              inc.id === id ? { ...inc, verdict } : inc,
            ),
          }
        : cur,
    )
  }

  const handleNote = async (id: string, note: string) => {
    await setIncidentNote(id, note)
    setDetail((cur) =>
      cur
        ? {
            ...cur,
            incidents: cur.incidents.map((inc) =>
              inc.id === id ? { ...inc, note } : inc,
            ),
          }
        : cur,
    )
  }

  const handleSelectMarker = (incidentId: string) => {
    setHighlightedId(incidentId)
    const el = document.getElementById(`incident-${incidentId}`)
    el?.scrollIntoView({ behavior: "smooth", block: "center" })
    setTimeout(() => {
      setHighlightedId((cur) => (cur === incidentId ? null : cur))
    }, 1200)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#000000] text-[#ffffff]">
        <HistoryShell />
        <main className="max-w-[1120px] mx-auto px-4 sm:px-6 py-12">
          <p className="text-[15px] font-light text-[#9a9a9a]">Loading session report...</p>
        </main>
      </div>
    )
  }

  if (!detail) {
    return (
      <div className="min-h-screen bg-[#000000] text-[#ffffff]">
        <HistoryShell />
        <main className="max-w-[1120px] mx-auto px-4 sm:px-6 py-14 space-y-4">
          <h1 className="text-[42px] font-normal tracking-[-0.04em]">Session not found</h1>
          <p className="text-[15px] font-light text-[#bdbdbd]">
            This session may have been deleted or never saved in this browser.
          </p>
          <div className="pt-2">
            <Button variant="outline" href="/history">
              Back to sessions
            </Button>
          </div>
        </main>
      </div>
    )
  }

  const { session, incidents, captures } = detail
  const endAt = session.endedAt ?? session.startedAt + (session.durationMs ?? 0)
  const minutes = Math.max(1, Math.round((endAt - session.startedAt) / 60000))
  const dateHeading = new Date(session.startedAt).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const captureMap = new Map(captures.map((c) => [c.id, c]))
  const markers = incidents.map((i) => ({
    id: i.id,
    at: i.at,
    severity: i.severity,
    message: i.message,
  }))

  return (
    <div className="min-h-screen bg-[#000000] text-[#ffffff]">
      <HistoryShell />

      <main className="max-w-[1120px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div>
          <Link
            href="/history"
            className="inline-flex items-center min-h-[44px] text-[14px] uppercase tracking-[0.025em] text-[#9a9a9a] hover:text-[#ffffff]"
          >
            Back to sessions
          </Link>

          <div className="mt-2 flex flex-wrap items-start justify-between gap-6">
            <div>
              <h1 className="text-[clamp(28px,3.6vw,42px)] font-normal leading-[1.2] tracking-[-0.04em]">
                {dateHeading}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[14px] text-[#bdbdbd] tabular-nums">
                <span>{minutes} min</span>
                <span>
                  Peak {session.peakPeople} {session.peakPeople === 1 ? "person" : "people"}
                </span>
                {session.studentName && <Chip tone="iris" glyph="info">{session.studentName}</Chip>}
                {session.invigilatorName && <Chip tone="iris" glyph="info">{session.invigilatorName}</Chip>}
                {session.status === "interrupted" && (
                  <Chip tone="caution" glyph="suspicious">
                    Interrupted
                  </Chip>
                )}
              </div>
              {session.status === "interrupted" && (
                <p className="mt-2 text-[13px] text-[#ffb829]">
                  This session ended unexpectedly (for example, a browser reload) and was recovered from the last 5-second checkpoint.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                onClick={async () => {
                  await exportSessionDetailToExcel(detail)
                  setToastMsg("Excel exported")
                  setToastOpen(true)
                }}
              >
                <FileSpreadsheet size={16} strokeWidth={1.5} aria-hidden="true" />
                Export Excel
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  await exportSessionDetailToPDF(detail)
                  setToastMsg("PDF downloaded")
                  setToastOpen(true)
                }}
              >
                <FileText size={16} strokeWidth={1.5} aria-hidden="true" />
                Download PDF
              </Button>
            </div>
          </div>
        </div>

        {/* Summary sentence */}
        <p className="text-[18px] font-extralight leading-[1.5] text-[#bdbdbd] max-w-[62ch]">
          {buildSessionSummaryText(session, incidents)}
        </p>

        {/* Session timeline */}
        <InkPanel as="section" aria-labelledby="report-timeline-heading">
          <h2 id="report-timeline-heading" className="text-[27px] font-normal">
            Session timeline
          </h2>
          <Timeline
            startAt={session.startedAt}
            endAt={Math.max(endAt, session.startedAt + 1000)}
            markers={markers}
            onSelectMarker={handleSelectMarker}
          />
        </InkPanel>

        {/* Incidents list */}
        <section aria-labelledby="report-incidents-heading" className="space-y-4">
          <h2 id="report-incidents-heading" className="text-[27px] font-normal">
            Incidents ({incidents.length})
          </h2>

          {incidents.length === 0 ? (
            <p className="py-8 text-[15px] font-light text-[#9a9a9a] border-t border-[rgba(255,255,255,0.08)]">
              Quiet watch. No incidents were logged during this session.
            </p>
          ) : (
            <div className="divide-y divide-[rgba(255,255,255,0.08)] border-y border-[rgba(255,255,255,0.08)]">
              {incidents.map((inc) => (
                <IncidentRow
                  key={inc.id}
                  incident={inc}
                  capture={inc.captureId ? captureMap.get(inc.captureId) : undefined}
                  highlighted={highlightedId === inc.id}
                  onVerdictChange={handleVerdict}
                  onNoteChange={handleNote}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Toast
        open={toastOpen}
        message={toastMsg}
        onClose={() => setToastOpen(false)}
      />
    </div>
  )
}
