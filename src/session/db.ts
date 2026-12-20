import { openDB, type DBSchema, type IDBPDatabase } from "idb"
import type { CheatingAlert, MonitoringMode, Severity } from "@/src/proctor/types"

export type Verdict = "needs-review" | "cleared" | "confirmed"

export interface RosterEntry {
  id: string
  name: string
  studentId: string
}

export interface SessionRecord {
  id: string
  startedAt: number
  endedAt?: number
  durationMs?: number
  peakPeople: number
  counts: { info: number; suspicious: number; critical: number }
  status: "recording" | "completed" | "interrupted"
  appVersion: string
  mode?: MonitoringMode
  roomName?: string
  roster?: RosterEntry[]
  studentName?: string
  invigilatorName?: string
}

export interface IncidentRecord {
  id: string
  sessionId: string
  at: number
  severity: Severity
  message: string // verbatim
  captureId?: string
  verdict: Verdict
  note?: string
  type?: CheatingAlert["type"]
  rawSeverity?: CheatingAlert["severity"]
  personId?: string
  studentName?: string
  studentId?: string
  signal?: string
  confidence?: number
}

export interface CaptureRecord {
  id: string
  sessionId: string
  at: number
  blob: Blob
  width: number
  height: number
}

interface ArgusDB extends DBSchema {
  sessions: {
    key: string
    value: SessionRecord
    indexes: { "by-startedAt": number }
  }
  incidents: {
    key: string
    value: IncidentRecord
    indexes: { "by-sessionId": string; "by-at": number }
  }
  captures: {
    key: string
    value: CaptureRecord
    indexes: { "by-sessionId": string }
  }
}

let dbPromise: Promise<IDBPDatabase<ArgusDB>> | null = null

export function getArgusDb(): Promise<IDBPDatabase<ArgusDB>> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB is only available in the browser"))
  }
  if (!dbPromise) {
    dbPromise = openDB<ArgusDB>("argus", 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("sessions")) {
          const sessions = db.createObjectStore("sessions", { keyPath: "id" })
          sessions.createIndex("by-startedAt", "startedAt")
        }
        if (!db.objectStoreNames.contains("incidents")) {
          const incidents = db.createObjectStore("incidents", { keyPath: "id" })
          incidents.createIndex("by-sessionId", "sessionId")
          incidents.createIndex("by-at", "at")
        }
        if (!db.objectStoreNames.contains("captures")) {
          const captures = db.createObjectStore("captures", { keyPath: "id" })
          captures.createIndex("by-sessionId", "sessionId")
        }
      },
    })
  }
  return dbPromise
}

export async function downscaleCaptureToJpeg(
  blob: Blob,
  maxWidth = 320,
  quality = 0.7,
): Promise<{ blob: Blob; width: number; height: number }> {
  if (typeof document === "undefined" || typeof createImageBitmap === "undefined") {
    return { blob, width: maxWidth, height: Math.round((maxWidth * 9) / 16) }
  }
  try {
    const bitmap = await createImageBitmap(blob)
    const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d")
    if (!ctx) {
      bitmap.close()
      return { blob, width: bitmap.width, height: bitmap.height }
    }
    ctx.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()
    const jpegBlob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((out) => resolve(out ?? blob), "image/jpeg", quality)
    })
    return { blob: jpegBlob, width, height }
  } catch {
    return { blob, width: maxWidth, height: Math.round((maxWidth * 9) / 16) }
  }
}
