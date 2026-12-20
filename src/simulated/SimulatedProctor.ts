"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { deriveDisplaySeverity, type Alert, type ProctorActions, type ProctorSnapshot } from "@/src/proctor/types"

const BASE_TIME = 1765872128000

const SCRIPT_PHASES = [
  {
    atSec: 0,
    overallStatus: "normal" as const,
    stateLabel: "NORMAL",
    headLabel: "NORMAL",
    headAngleDeg: -1.8,
    headPosition: "normal" as const,
    headTurningSeconds: 0,
    headTurningProgress: 0,
    people: 1,
    incidents: [] as Alert[],
    confirmedDetections: [],
  },
  {
    atSec: 6,
    overallStatus: "suspicious" as const,
    stateLabel: "SUSPICIOUS",
    headLabel: "TURNING RIGHT",
    headAngleDeg: 18.4,
    headPosition: "turning_right" as const,
    headTurningSeconds: 18,
    headTurningProgress: 60,
    people: 1,
    incidents: [
      {
        id: "sim-1",
        at: BASE_TIME + 45000,
        message: "SUSPICIOUS: Head turned RIGHT for 30+ seconds",
        severity: deriveDisplaySeverity("SUSPICIOUS: Head turned RIGHT for 30+ seconds"),
        type: "head_turning" as const,
        rawSeverity: "critical" as const,
      },
    ],
    confirmedDetections: [],
  },
  {
    atSec: 12,
    overallStatus: "cheating" as const,
    stateLabel: "CRITICAL",
    headLabel: "TURNING RIGHT",
    headAngleDeg: 24.2,
    headPosition: "turning_right" as const,
    headTurningSeconds: 26,
    headTurningProgress: 87,
    people: 2,
    incidents: [
      {
        id: "sim-2",
        at: BASE_TIME + 98000,
        message: "PROHIBITED: MOBILE PHONE detected (84% confidence)",
        severity: deriveDisplaySeverity("PROHIBITED: MOBILE PHONE detected (84% confidence)"),
        type: "object" as const,
        rawSeverity: "critical" as const,
      },
      {
        id: "sim-1",
        at: BASE_TIME + 45000,
        message: "SUSPICIOUS: Head turned RIGHT for 30+ seconds",
        severity: deriveDisplaySeverity("SUSPICIOUS: Head turned RIGHT for 30+ seconds"),
        type: "head_turning" as const,
        rawSeverity: "critical" as const,
      },
    ],
    confirmedDetections: [
      {
        label: "MOBILE PHONE",
        rawClass: "cell phone",
        confidence: 0.84,
        bbox: [420, 260, 140, 220] as [number, number, number, number],
        frameCount: 6,
      },
    ],
  },
  {
    atSec: 19,
    overallStatus: "normal" as const,
    stateLabel: "NORMAL",
    headLabel: "NORMAL",
    headAngleDeg: -0.9,
    headPosition: "normal" as const,
    headTurningSeconds: 0,
    headTurningProgress: 0,
    people: 1,
    incidents: [
      {
        id: "sim-2",
        at: BASE_TIME + 98000,
        message: "PROHIBITED: MOBILE PHONE detected (84% confidence)",
        severity: deriveDisplaySeverity("PROHIBITED: MOBILE PHONE detected (84% confidence)"),
        type: "object" as const,
        rawSeverity: "critical" as const,
      },
      {
        id: "sim-1",
        at: BASE_TIME + 45000,
        message: "SUSPICIOUS: Head turned RIGHT for 30+ seconds",
        severity: deriveDisplaySeverity("SUSPICIOUS: Head turned RIGHT for 30+ seconds"),
        type: "head_turning" as const,
        rawSeverity: "critical" as const,
      },
    ],
    confirmedDetections: [],
  },
]

export function useSimulatedProctor() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [tick, setTick] = useState(0)
  const [running, setRunning] = useState(true)
  const [soundOn, setSoundOn] = useState(true)

  useEffect(() => {
    if (!running) return
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const timer = setInterval(() => {
      setTick((t) => (t + 1) % 24)
    }, 1000)
    return () => clearInterval(timer)
  }, [running])

  const phase = useMemo(() => {
    let active = SCRIPT_PHASES[0]
    for (const p of SCRIPT_PHASES) {
      if (tick >= p.atSec) active = p
    }
    return active
  }, [tick])

  const snapshot: ProctorSnapshot = useMemo(
    () => ({
      mode: "single" as const,
      roomName: "",
      trackedPeople: [],
      modelsReady: true,
      modelLoadingStatus: "All models loaded",
      monitoring: running,
      overallStatus: phase.overallStatus,
      stateLabel: phase.stateLabel,
      headPose: {
        position: phase.headPosition,
        angle: phase.headAngleDeg,
      },
      headLabel: phase.headLabel,
      headAngleDeg: phase.headAngleDeg,
      headTurningSeconds: phase.headTurningSeconds,
      headTurningProgress: phase.headTurningProgress,
      people: phase.people,
      incidents: phase.incidents,
      totalIncidents: phase.incidents.length,
      criticalCount: phase.incidents.filter((i) => i.severity === "critical").length,
      confirmedDetections: phase.confirmedDetections,
      soundOn,
      startedAt: BASE_TIME,
      studentName: "HGG",
      invigilatorName: "SJAHD",
      sessionFormOpen: false,
      formMode: "single" as const,
      formRoomName: "",
      formRosterText: "",
      formStudentName: "",
      formInvigilatorName: "",
      formError: "",
    }),
    [phase, running, soundOn],
  )

  const actions: ProctorActions = useMemo(
    () => ({
      start: () => setRunning(true),
      stop: () => setRunning(false),
      clear: () => setTick(0),
      toggleSound: () => setSoundOn((s) => !s),
      initAudio: () => {},
      capture: () => {},
      exportExcel: () => {},
      exportPdf: () => {},
      setFormMode: () => {},
      setFormRoomName: () => {},
      setFormRosterText: () => {},
      setFormStudentName: () => {},
      setFormInvigilatorName: () => {},
      submitSessionForm: async () => {},
      closeSessionForm: () => {},
      clearError: () => {},
    }),
    [],
  )

  return { snapshot, actions, videoRef, canvasRef }
}
