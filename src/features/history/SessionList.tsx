"use client"

import * as React from "react"
import { Button, Chip, Dialog, InkPanel, Numeral, type TimelineMarker } from "@/src/ui"
import { CANONICAL_COPY } from "@/src/lib/brand"
import {
  clearAllHistory,
  getArgusDb,
  listSessions,
  markStaleRecordingSessionsInterrupted,
  type IncidentRecord,
  type SessionRecord,
} from "@/src/session"
import { HistoryShell } from "./HistoryShell"
import { SessionRow } from "./SessionRow"

interface StudentSummaryRow {
  name: string
  studentId: string
  lastEvent: string
  incidents: number
  critical: number
  status: "critical" | "suspicious" | "clear"
}

export function SessionList() {
  const [sessions, setSessions] = React.useState<SessionRecord[]>([])
  const [markersBySession, setMarkersBySession] = React.useState<
    Record<string, TimelineMarker[]>
  >({})
  const [incidentsBySession, setIncidentsBySession] = React.useState<
    Record<string, IncidentRecord[]>
  >({})
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [dateQuery, setDateQuery] = React.useState("")
  const [modeFilter, setModeFilter] = React.useState<"all" | "single" | "classroom">("all")
  const [studentStatusFilter, setStudentStatusFilter] = React.useState<"all" | "flagged" | "clear">("all")
  const [confirmClearOpen, setConfirmClearOpen] = React.useState(false)
  const searchId = React.useId()

  const load = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      await markStaleRecordingSessionsInterrupted()
      const list = await listSessions()
      const db = await getArgusDb()
      const map: Record<string, TimelineMarker[]> = {}
      const incMap: Record<string, IncidentRecord[]> = {}
      for (const s of list) {
        const incs = await db.getAllFromIndex("incidents", "by-sessionId", s.id)
        incMap[s.id] = incs
        map[s.id] = incs.map((inc) => ({
          id: inc.id,
          at: inc.at,
          severity: inc.severity,
          message: inc.message,
        }))
      }
      setSessions(list)
      setMarkersBySession(map)
      setIncidentsBySession(incMap)
    } catch {
      setError("Could not read saved sessions from this browser's IndexedDB storage.")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  const filtered = React.useMemo(() => {
    const q = dateQuery.trim().toLowerCase()
    return sessions.filter((s) => {
      const sMode = s.mode ?? "single"
      if (modeFilter !== "all" && sMode !== modeFilter) return false
      if (!q) return true
      const d = new Date(s.startedAt)
      const iso = d.toISOString().slice(0, 10)
      const readable = d
        .toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
        .toLowerCase()
      const student = (s.studentName ?? "").toLowerCase()
      const room = (s.roomName ?? "").toLowerCase()
      return iso.includes(q) || readable.includes(q) || student.includes(q) || room.includes(q)
    })
  }, [sessions, dateQuery, modeFilter])

  const totalExaminees = sessions.reduce(
    (sum, s) => sum + Math.max(s.roster?.length ?? 0, s.peakPeople || 1),
    0,
  )
  const totalIncidents = sessions.reduce(
    (sum, s) => sum + s.counts.info + s.counts.suspicious + s.counts.critical,
    0,
  )
  const totalCritical = sessions.reduce((sum, s) => sum + s.counts.critical, 0)

  const latestClassroom = React.useMemo(
    () => filtered.find((s) => s.mode === "classroom"),
    [filtered],
  )

  const classroomBreakdown: StudentSummaryRow[] = React.useMemo(() => {
    if (!latestClassroom) return []
    const incs = incidentsBySession[latestClassroom.id] ?? []
    const byStudent = new Map<string, StudentSummaryRow>()

    for (const r of latestClassroom.roster ?? []) {
      byStudent.set(r.studentId || r.id, {
        name: r.name,
        studentId: r.studentId || r.id,
        lastEvent: "Verified continuous watch",
        incidents: 0,
        critical: 0,
        status: "clear",
      })
    }

    for (const inc of incs) {
      const key = inc.studentId || inc.personId || "UNASSIGNED"
      const cur = byStudent.get(key) ?? {
        name: inc.studentName || key,
        studentId: key,
        lastEvent: inc.message,
        incidents: 0,
        critical: 0,
        status: "clear" as const,
      }
      cur.incidents += 1
      if (inc.severity === "critical") {
        cur.critical += 1
        cur.status = "critical"
      } else if (inc.severity === "suspicious" && cur.status === "clear") {
        cur.status = "suspicious"
      }
      cur.lastEvent = inc.message
      byStudent.set(key, cur)
    }

    return Array.from(byStudent.values()).filter((row) => {
      if (studentStatusFilter === "flagged") return row.status !== "clear"
      if (studentStatusFilter === "clear") return row.status === "clear"
      return true
    })
  }, [latestClassroom, incidentsBySession, studentStatusFilter])

  return (
    <div className="min-h-screen bg-[#000000] text-[#ffffff]">
      <HistoryShell />

      <main className="max-w-[1120px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[48px] font-normal leading-[1.1] tracking-[-0.035em]">
              Sessions
            </h1>
            <p className="mt-2 text-[15px] font-light text-[#9a9a9a]">
              {CANONICAL_COPY.historyDeviceNote} {CANONICAL_COPY.historyClearLiveNote}
            </p>
          </div>

          {sessions.length > 0 && (
            <Button
              variant="ghost"
              onClick={() => setConfirmClearOpen(true)}
              className="text-[#ff3b4e] hover:text-[#ff3b4e]"
            >
              Clear all history
            </Button>
          )}
        </div>

        {/* Four floating numerals on void */}
        <section aria-label="History summary" className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-[13px] font-medium text-[#9a9a9a]">Total sessions</p>
            <Numeral value={sessions.length} className="mt-1 text-[#ffffff]" />
          </div>
          <div>
            <p className="text-[13px] font-medium text-[#9a9a9a]">Total examinees</p>
            <Numeral value={totalExaminees} className="mt-1 text-[#2fd4a7]" />
          </div>
          <div>
            <p className="text-[13px] font-medium text-[#9a9a9a]">Total incidents</p>
            <Numeral
              value={totalIncidents}
              className={`mt-1 ${totalIncidents > 0 ? "text-[#ffb829]" : "text-[#ffffff]"}`}
            />
          </div>
          <div>
            <p className="text-[13px] font-medium text-[#9a9a9a]">Critical incidents</p>
            <Numeral
              value={totalCritical}
              className={`mt-1 ${totalCritical > 0 ? "text-[#ff3b4e]" : "text-[#ffffff]"}`}
            />
          </div>
        </section>

        {/* Search & mode filter */}
        <div className="mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-sm w-full">
            <label
              htmlFor={searchId}
              className="block text-[13px] font-medium text-[#9a9a9a] mb-2"
            >
              Filter by date, room, or student
            </label>
            <input
              id={searchId}
              type="search"
              value={dateQuery}
              onChange={(e) => setDateQuery(e.target.value)}
              placeholder="e.g. Lab A or 2026-12-19"
              className="w-full min-h-[44px] rounded-[12px] bg-[#000000] border border-[rgba(255,255,255,0.16)] focus:border-[#8052ff] focus:outline-none px-4 py-2 text-[15px] text-[#ffffff] placeholder:text-[#9a9a9a]"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by session mode"
            className="inline-flex items-center gap-1 rounded-[12px] border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.03)] p-1 self-start sm:self-auto"
          >
            {(["all", "single", "classroom"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`px-3.5 py-2 rounded-[8px] text-[13px] font-medium capitalize transition-colors ${
                  modeFilter === m
                    ? "bg-[#8052ff] text-[#ffffff]"
                    : "text-[#9a9a9a] hover:text-[#ffffff]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Session rows */}
        <section aria-label="Recorded sessions" className="mt-8">
          {loading ? (
            <p className="py-12 text-[15px] font-light text-[#9a9a9a]">
              Loading saved sessions...
            </p>
          ) : error ? (
            <div role="alert" className="py-12 space-y-3">
              <p className="text-[20px] text-[#ff3b4e]">{error}</p>
              <Button variant="outline" onClick={load}>
                Try again
              </Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-14 border-t border-[rgba(255,255,255,0.08)] space-y-4">
              <p className="text-[27px] font-normal leading-[1.15]">
                {sessions.length === 0
                  ? "No sessions yet. Start one and its report appears here."
                  : "No sessions match that filter."}
              </p>
              <p className="text-[15px] font-light text-[#bdbdbd]">
                {sessions.length === 0
                  ? "Every monitored exam saves its timeline, flags, and captures locally in this browser."
                  : "Clear the search field to inspect all saved sessions."}
              </p>
              {sessions.length === 0 && (
                <div className="pt-2">
                  <Button variant="primary" href="/monitor">
                    {CANONICAL_COPY.primaryCta}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[rgba(255,255,255,0.08)] border-y border-[rgba(255,255,255,0.08)]">
              {filtered.map((s) => (
                <SessionRow
                  key={s.id}
                  session={s}
                  markers={markersBySession[s.id] ?? []}
                />
              ))}
            </div>
          )}
        </section>

        {/* Latest Classroom Student Breakdown Table */}
        {latestClassroom && (
          <InkPanel as="section" aria-labelledby="classroom-breakdown-heading" className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 id="classroom-breakdown-heading" className="text-[22px] font-normal text-[#ffffff]">
                  Student breakdown — {latestClassroom.roomName || "Classroom session"}
                </h2>
                <p className="mt-1 text-[13px] text-[#9a9a9a]">
                  Per-seat incident summary from the latest classroom session.
                </p>
              </div>
              <div
                role="group"
                aria-label="Filter student breakdown"
                className="inline-flex items-center gap-1 rounded-[10px] border border-[rgba(255,255,255,0.12)] bg-[#000000] p-1"
              >
                {(["all", "flagged", "clear"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStudentStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-[7px] text-[12px] font-medium capitalize transition-colors ${
                      studentStatusFilter === st
                        ? "bg-[#8052ff] text-[#ffffff]"
                        : "text-[#9a9a9a] hover:text-[#ffffff]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {classroomBreakdown.length === 0 ? (
              <p className="mt-5 text-[14px] text-[#9a9a9a]">
                No students match the selected status filter.
              </p>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[rgba(255,255,255,0.08)] text-[12px] text-[#9a9a9a]">
                      <th scope="col" className="py-2.5 pr-4 font-medium">Student</th>
                      <th scope="col" className="py-2.5 px-4 font-medium">ID</th>
                      <th scope="col" className="py-2.5 px-4 font-medium">Last event</th>
                      <th scope="col" className="py-2.5 px-4 font-medium text-right">Incidents</th>
                      <th scope="col" className="py-2.5 px-4 font-medium text-right">Critical</th>
                      <th scope="col" className="py-2.5 pl-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(255,255,255,0.06)] text-[13px]">
                    {classroomBreakdown.map((row) => (
                      <tr key={row.studentId} className="hover:bg-[rgba(255,255,255,0.03)]">
                        <td className="py-3 pr-4 text-[#ffffff] font-medium">{row.name}</td>
                        <td className="py-3 px-4 text-[#9a9a9a] tabular-nums">{row.studentId}</td>
                        <td className="py-3 px-4 text-[#bdbdbd] max-w-[320px] truncate">{row.lastEvent}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-[#ffffff]">{row.incidents}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-[#ff3b4e]">{row.critical}</td>
                        <td className="py-3 pl-4">
                          <Chip
                            tone={
                              row.status === "critical"
                                ? "critical"
                                : row.status === "suspicious"
                                  ? "caution"
                                  : "safe"
                            }
                          >
                            {row.status === "critical"
                              ? "Critical"
                              : row.status === "suspicious"
                                ? "Suspicious"
                                : "Clear"}
                          </Chip>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </InkPanel>
        )}
      </main>

      <Dialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title="Clear all saved history"
        description="This permanently deletes every session, flag, capture thumbnail, and reviewer note from this browser."
      >
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setConfirmClearOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={async () => {
              await clearAllHistory()
              setConfirmClearOpen(false)
              load()
            }}
          >
            Delete all history
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
