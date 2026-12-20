"use client"

import { useEffect, useRef } from "react"
import { APP_VERSION } from "@/src/lib/brand"
import type { ProctorSnapshot } from "@/src/proctor/types"
import { downscaleCaptureToJpeg, type SessionRecord } from "./db"
import {
  addCapture,
  addIncident,
  markStaleRecordingSessionsInterrupted,
  putSession,
} from "./repo"

export function useSessionRecorder(snapshot: ProctorSnapshot) {
  const activeSessionRef = useRef<SessionRecord | null>(null)
  const seenIncidentKeysRef = useRef<Set<string>>(new Set())
  const lastCaptureAtRef = useRef<number>(0)
  const lastCaptureIdRef = useRef<string | undefined>(undefined)
  const wasMonitoringRef = useRef<boolean>(false)

  // Recover any stale recording sessions left from reload/crash
  useEffect(() => {
    markStaleRecordingSessionsInterrupted().catch(() => {})
  }, [])

  // Detect monitoring start & stop transitions
  useEffect(() => {
    const wasMonitoring = wasMonitoringRef.current
    const isMonitoring = snapshot.monitoring

    if (!wasMonitoring && isMonitoring) {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
      const startedAt = snapshot.startedAt ?? Date.now()
      const rec: SessionRecord = {
        id,
        startedAt,
        endedAt: startedAt,
        durationMs: 0,
        peakPeople: snapshot.people,
        counts: { info: 0, suspicious: 0, critical: 0 },
        status: "recording",
        appVersion: APP_VERSION,
        mode: snapshot.mode,
        roomName: snapshot.roomName || undefined,
        roster:
          snapshot.mode === "classroom"
            ? snapshot.trackedPeople.map((p) => ({
                id: p.id,
                name: p.label,
                studentId: p.studentId ?? p.id,
              }))
            : undefined,
        studentName: snapshot.studentName || undefined,
        invigilatorName: snapshot.invigilatorName || undefined,
      }
      activeSessionRef.current = rec
      seenIncidentKeysRef.current.clear()
      lastCaptureIdRef.current = undefined
      putSession(rec).catch(() => {})
    } else if (wasMonitoring && !isMonitoring && activeSessionRef.current) {
      const endedAt = Date.now()
      const finalized: SessionRecord = {
        ...activeSessionRef.current,
        endedAt,
        durationMs: Math.max(0, endedAt - activeSessionRef.current.startedAt),
        status: "completed",
      }
      activeSessionRef.current = null
      putSession(finalized).catch(() => {})
    }

    wasMonitoringRef.current = isMonitoring
  }, [
    snapshot.monitoring,
    snapshot.startedAt,
    snapshot.studentName,
    snapshot.invigilatorName,
    snapshot.people,
  ])

  // Track peakPeople & new incidents (deduped; Clear does NOT erase saved incidents)
  useEffect(() => {
    const session = activeSessionRef.current
    if (!session) return

    let changed = false
    if (snapshot.people > session.peakPeople) {
      session.peakPeople = snapshot.people
      changed = true
    }

    for (const inc of snapshot.incidents) {
      const key = `${inc.id}::${inc.at}::${inc.message}`
      if (seenIncidentKeysRef.current.has(key)) continue
      seenIncidentKeysRef.current.add(key)

      session.counts[inc.severity] = (session.counts[inc.severity] ?? 0) + 1
      changed = true

      addIncident({
        id: inc.id,
        sessionId: session.id,
        at: inc.at,
        severity: inc.severity,
        message: inc.message,
        captureId: lastCaptureIdRef.current,
        verdict: "needs-review",
        type: inc.type,
        rawSeverity: inc.rawSeverity,
        personId: inc.personId,
        studentName: inc.studentName,
        studentId: inc.studentId,
        signal: inc.signal,
        confidence: inc.confidence,
      }).catch(() => {})
    }

    if (snapshot.mode === "classroom" && snapshot.trackedPeople.length > (session.roster?.length ?? 0)) {
      session.roster = snapshot.trackedPeople.map((p) => ({
        id: p.id,
        name: p.label,
        studentId: p.studentId ?? p.id,
      }))
      changed = true
    }

    if (changed) {
      const now = Date.now()
      session.endedAt = now
      session.durationMs = Math.max(0, now - session.startedAt)
      putSession({ ...session }).catch(() => {})
    }
  }, [snapshot.people, snapshot.incidents, snapshot.mode, snapshot.trackedPeople])

  // Persist downscaled capture thumbnails
  useEffect(() => {
    const session = activeSessionRef.current
    const cap = snapshot.lastCapture
    if (!session || !cap || cap.at === lastCaptureAtRef.current) return
    lastCaptureAtRef.current = cap.at

    const captureId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `cap-${cap.at}`
    lastCaptureIdRef.current = captureId

    downscaleCaptureToJpeg(cap.blob, 320, 0.7)
      .then((scaled) =>
        addCapture({
          id: captureId,
          sessionId: session.id,
          at: cap.at,
          blob: scaled.blob,
          width: scaled.width,
          height: scaled.height,
        }),
      )
      .catch(() => {})
  }, [snapshot.lastCapture])

  // 5s checkpoint + visibilitychange + pagehide
  useEffect(() => {
    const flushCheckpoint = () => {
      const session = activeSessionRef.current
      if (!session) return
      const now = Date.now()
      session.endedAt = now
      session.durationMs = Math.max(0, now - session.startedAt)
      putSession({ ...session }).catch(() => {})
    }

    const timer = setInterval(flushCheckpoint, 5000)
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushCheckpoint()
    }
    window.addEventListener("pagehide", flushCheckpoint)
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      clearInterval(timer)
      window.removeEventListener("pagehide", flushCheckpoint)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])
}
