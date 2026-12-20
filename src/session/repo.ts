import {
  getArgusDb,
  type CaptureRecord,
  type IncidentRecord,
  type SessionRecord,
  type Verdict,
} from "./db"
import { exportSessionToExcel, exportSessionToPDF } from "@/src/proctor/exporters"
import type { CheatingAlert } from "@/src/proctor/types"

export interface SessionDetail {
  session: SessionRecord
  incidents: IncidentRecord[]
  captures: CaptureRecord[]
}

export async function markStaleRecordingSessionsInterrupted(): Promise<number> {
  const db = await getArgusDb()
  const all = await db.getAll("sessions")
  let updated = 0
  for (const s of all) {
    if (s.status === "recording") {
      const endedAt = s.endedAt ?? s.startedAt + (s.durationMs ?? 0)
      await db.put("sessions", {
        ...s,
        status: "interrupted",
        endedAt,
        durationMs: Math.max(0, endedAt - s.startedAt),
      })
      updated++
    }
  }
  return updated
}

export async function putSession(session: SessionRecord): Promise<void> {
  const db = await getArgusDb()
  await db.put("sessions", session)
}

export async function addIncident(incident: IncidentRecord): Promise<void> {
  const db = await getArgusDb()
  await db.put("incidents", incident)
}

export async function addCapture(capture: CaptureRecord): Promise<void> {
  const db = await getArgusDb()
  await db.put("captures", capture)
}

export async function listSessions(): Promise<SessionRecord[]> {
  const db = await getArgusDb()
  const all = await db.getAll("sessions")
  return all.sort((a, b) => b.startedAt - a.startedAt)
}

export async function getSessionDetail(sessionId: string): Promise<SessionDetail | null> {
  const db = await getArgusDb()
  const session = await db.get("sessions", sessionId)
  if (!session) return null
  const incidents = (await db.getAllFromIndex("incidents", "by-sessionId", sessionId)).sort(
    (a, b) => b.at - a.at,
  )
  const captures = (await db.getAllFromIndex("captures", "by-sessionId", sessionId)).sort(
    (a, b) => b.at - a.at,
  )
  return { session, incidents, captures }
}

export async function setIncidentVerdict(incidentId: string, verdict: Verdict): Promise<void> {
  const db = await getArgusDb()
  const item = await db.get("incidents", incidentId)
  if (!item) return
  await db.put("incidents", { ...item, verdict })
}

export async function setIncidentNote(incidentId: string, note: string): Promise<void> {
  const db = await getArgusDb()
  const item = await db.get("incidents", incidentId)
  if (!item) return
  await db.put("incidents", { ...item, note })
}

export async function deleteSession(sessionId: string): Promise<void> {
  const db = await getArgusDb()
  const tx = db.transaction(["sessions", "incidents", "captures"], "readwrite")
  await tx.objectStore("sessions").delete(sessionId)
  const incKeys = await tx.objectStore("incidents").index("by-sessionId").getAllKeys(sessionId)
  for (const k of incKeys) await tx.objectStore("incidents").delete(k)
  const capKeys = await tx.objectStore("captures").index("by-sessionId").getAllKeys(sessionId)
  for (const k of capKeys) await tx.objectStore("captures").delete(k)
  await tx.done
}

export async function clearAllHistory(): Promise<void> {
  const db = await getArgusDb()
  const tx = db.transaction(["sessions", "incidents", "captures"], "readwrite")
  await tx.objectStore("sessions").clear()
  await tx.objectStore("incidents").clear()
  await tx.objectStore("captures").clear()
  await tx.done
}

function inferAlertType(inc: IncidentRecord): CheatingAlert["type"] {
  if (inc.type) return inc.type
  if (inc.message.startsWith("WARNING:")) return "multiple_people"
  if (inc.message.startsWith("SUSPICIOUS:")) return "head_turning"
  return "object"
}

function inferRawSeverity(inc: IncidentRecord): CheatingAlert["severity"] {
  if (inc.rawSeverity) return inc.rawSeverity
  if (inc.severity === "critical") return "critical"
  if (inc.severity === "suspicious") return "critical"
  return "medium"
}

export function toExportInput(detail: SessionDetail) {
  const { session, incidents } = detail
  const alerts: CheatingAlert[] = incidents.map((inc) => ({
    id: inc.id,
    type: inferAlertType(inc),
    message: inc.message,
    timestamp: new Date(inc.at),
    severity: inferRawSeverity(inc),
  }))

  const overallStatus: "normal" | "suspicious" | "cheating" =
    session.counts.critical > 0
      ? "cheating"
      : session.counts.suspicious > 0
        ? "suspicious"
        : "normal"

  return {
    alerts,
    studentName: session.studentName ?? "",
    invigilatorName: session.invigilatorName ?? "",
    sessionStart: new Date(session.startedAt),
    sessionEnd: new Date(session.endedAt ?? session.startedAt),
    totalIncidents: incidents.length,
    criticalAlerts: incidents.filter((i) => inferRawSeverity(i) === "critical").length,
    peopleCount: session.peakPeople,
    overallStatus,
  }
}

export async function exportSessionDetailToExcel(detail: SessionDetail): Promise<void> {
  await exportSessionToExcel(toExportInput(detail))
}

export async function exportSessionDetailToPDF(detail: SessionDetail): Promise<void> {
  await exportSessionToPDF(toExportInput(detail))
}

export function buildSessionSummaryText(session: SessionRecord, incidents: IncidentRecord[]): string {
  const end = session.endedAt ?? session.startedAt + (session.durationMs ?? 0)
  const minutes = Math.max(1, Math.round((end - session.startedAt) / 60000))
  const critical = incidents.filter((i) => i.severity === "critical").length
  const suspicious = incidents.filter((i) => i.severity === "suspicious").length

  if (critical === 0 && suspicious === 0 && incidents.length === 0) {
    return `No flags in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`
  }

  // Find busiest 10-minute window
  const sorted = [...incidents].sort((a, b) => a.at - b.at)
  let bestStart = sorted[0]?.at ?? session.startedAt
  let bestCount = 0
  const windowMs = 10 * 60 * 1000
  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i].at
    let count = 0
    for (let j = i; j < sorted.length && sorted[j].at <= start + windowMs; j++) {
      count++
    }
    if (count > bestCount) {
      bestCount = count
      bestStart = start
    }
  }
  const fmt = (ms: number) => {
    const d = new Date(ms)
    return `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`
  }

  return `${critical} critical and ${suspicious} suspicious flags across ${minutes} ${minutes === 1 ? "minute" : "minutes"}. Most flags occurred between ${fmt(bestStart)} and ${fmt(bestStart + windowMs)}.`
}
