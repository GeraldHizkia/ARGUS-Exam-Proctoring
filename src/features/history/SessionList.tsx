"use client"

import * as React from "react"
import { Button, Dialog, Numeral, type TimelineMarker } from "@/src/ui"
import { CANONICAL_COPY } from "@/src/lib/brand"
import {
  clearAllHistory,
  getArgusDb,
  listSessions,
  markStaleRecordingSessionsInterrupted,
  type SessionRecord,
} from "@/src/session"
import { HistoryShell } from "./HistoryShell"
import { SessionRow } from "./SessionRow"

export function SessionList() {
  const [sessions, setSessions] = React.useState<SessionRecord[]>([])
  const [markersBySession, setMarkersBySession] = React.useState<
    Record<string, TimelineMarker[]>
  >({})
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [dateQuery, setDateQuery] = React.useState("")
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
      for (const s of list) {
        const incs = await db.getAllFromIndex("incidents", "by-sessionId", s.id)
        map[s.id] = incs.map((inc) => ({
          id: inc.id,
          at: inc.at,
          severity: inc.severity,
          message: inc.message,
        }))
      }
      setSessions(list)
      setMarkersBySession(map)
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
    if (!q) return sessions
    return sessions.filter((s) => {
      const d = new Date(s.startedAt)
      const iso = d.toISOString().slice(0, 10)
      const readable = d
        .toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
        .toLowerCase()
      const student = (s.studentName ?? "").toLowerCase()
      return iso.includes(q) || readable.includes(q) || student.includes(q)
    })
  }, [sessions, dateQuery])

  const totalIncidents = sessions.reduce(
    (sum, s) => sum + s.counts.info + s.counts.suspicious + s.counts.critical,
    0,
  )
  const totalCritical = sessions.reduce((sum, s) => sum + s.counts.critical, 0)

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

        {/* Three floating numerals on void */}
        <section aria-label="History summary" className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <p className="text-[13px] font-medium text-[#9a9a9a]">Total sessions</p>
            <Numeral value={sessions.length} className="mt-1 text-[#ffffff]" />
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

        {/* Search by date or student */}
        <div className="mt-10 max-w-sm">
          <label
            htmlFor={searchId}
            className="block text-[13px] font-medium text-[#9a9a9a] mb-2"
          >
            Filter by date or student
          </label>
          <input
            id={searchId}
            type="search"
            value={dateQuery}
            onChange={(e) => setDateQuery(e.target.value)}
            placeholder="e.g. Dec 16 or 2026-12-16"
            className="w-full min-h-[44px] rounded-[12px] bg-[#000000] border border-[rgba(255,255,255,0.16)] focus:border-[#8052ff] focus:outline-none px-4 py-2 text-[15px] text-[#ffffff] placeholder:text-[#9a9a9a]"
          />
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
