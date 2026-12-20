"use client"

import { useRef, useState, useEffect, useCallback, useMemo } from "react"
import {
  HEAD_TURNING_THRESHOLD,
  HEAD_NORMAL_RESET_TIME,
  DETECTION_INTERVAL,
  PROHIBITED_CLASSES,
  PERSON_MIN_CONFIDENCE,
  PERSON_MIN_AREA,
  BASELINE_OVERLAY_STYLE,
  type DetectionOverlayStyle,
} from "./constants"
import {
  deriveDisplaySeverity,
  type Alert,
  type CheatingAlert,
  type DetectedItem,
  type HeadPoseResult,
  type MonitoringMode,
  type ProctorActions,
  type ProctorError,
  type ProctorSnapshot,
  type TrackedPerson,
} from "./types"
import { ClassroomTracker } from "./multiTracker"
import {
  captureVideoFrame,
  exportSessionToExcel,
  exportSessionToPDF,
} from "./exporters"

function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  len: number,
) {
  const b = Math.min(len, w * 0.35, h * 0.35)
  ctx.beginPath()
  // top-left
  ctx.moveTo(x, y + b)
  ctx.lineTo(x, y)
  ctx.lineTo(x + b, y)
  // top-right
  ctx.moveTo(x + w - b, y)
  ctx.lineTo(x + w, y)
  ctx.lineTo(x + w, y + b)
  // bottom-right
  ctx.moveTo(x + w, y + h - b)
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x + w - b, y + h)
  // bottom-left
  ctx.moveTo(x + b, y + h)
  ctx.lineTo(x, y + h)
  ctx.lineTo(x, y + h - b)
  ctx.stroke()
}

export function useProctor(overlayStyle: DetectionOverlayStyle = BASELINE_OVERLAY_STYLE) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)

  // Model refs
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cocoModelRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const faceModelRef = useRef<any>(null)

  // Tracking refs
  const trackedItemsRef = useRef<
    Map<string, { count: number; lastSeen: number; alerted: boolean }>
  >(new Map())
  const suspiciousHeadStartRef = useRef<number | null>(null)
  const headTimerRef = useRef<number>(0)
  const headNormalStartRef = useRef<number | null>(null)
  const lastBuzzerRef = useRef<number>(0)
  const personCountHistoryRef = useRef<number[]>([])
  const noFaceCountRef = useRef<number>(0)
  const soundOnRef = useRef<boolean>(true)
  const lastClearBackupRef = useRef<{
    alerts: CheatingAlert[]
    totalIncidents: number
    criticalAlerts: number
  } | null>(null)

  const [isMonitoring, setIsMonitoring] = useState(false)
  const [modelLoaded, setModelLoaded] = useState(false)
  const [modelLoadingStatus, setModelLoadingStatus] = useState("Initializing...")
  const [confirmedDetections, setConfirmedDetections] = useState<DetectedItem[]>([])
  const [headPose, setHeadPose] = useState<HeadPoseResult | null>(null)
  const [alerts, setAlerts] = useState<CheatingAlert[]>([])
  const [totalIncidents, setTotalIncidents] = useState(0)
  const [criticalAlerts, setCriticalAlerts] = useState(0)
  const [peopleCount, setPeopleCount] = useState(0)
  const [overallStatus, setOverallStatus] = useState<"normal" | "suspicious" | "cheating">("normal")
  const [sessionStart, setSessionStart] = useState<Date | null>(null)
  const [soundOn, setSoundOn] = useState(true)
  const [error, setError] = useState<ProctorError | undefined>(undefined)
  const [lastCapture, setLastCapture] = useState<
    { at: number; blob: Blob; width: number; height: number } | undefined
  >(undefined)

  // All alerts stored in memory for export
  const allAlertsRef = useRef<CheatingAlert[]>([])

  // Session info
  const [mode, setMode] = useState<MonitoringMode>("single")
  const [roomName, setRoomName] = useState("")
  const [trackedPeople, setTrackedPeople] = useState<TrackedPerson[]>([])
  const classroomTrackerRef = useRef<ClassroomTracker>(new ClassroomTracker())
  const modeRef = useRef<MonitoringMode>("single")

  const [showSessionForm, setShowSessionForm] = useState(false)
  const [formMode, setFormMode] = useState<MonitoringMode>("single")
  const [formRoomName, setFormRoomName] = useState("")
  const [formRosterText, setFormRosterText] = useState("")
  const [studentName, setStudentName] = useState("")
  const [invigilatorName, setInvigilatorName] = useState("")
  const [formStudentName, setFormStudentName] = useState("")
  const [formInvigilatorName, setFormInvigilatorName] = useState("")
  const [formError, setFormError] = useState("")

  // Load TensorFlow.js + COCO-SSD + BlazeFace dynamically
  useEffect(() => {
    let cancelled = false

    const loadModels = async () => {
      try {
        setModelLoadingStatus("Loading TensorFlow.js...")
        const tf = await import("@tensorflow/tfjs")
        await tf.ready()

        if (cancelled) return

        setModelLoadingStatus("Loading object detection model...")
        const cocoSsd = await import("@tensorflow-models/coco-ssd")
        const cocoModel = await cocoSsd.load({ base: "mobilenet_v2" })
        cocoModelRef.current = cocoModel

        if (cancelled) return

        setModelLoadingStatus("Loading face detection model...")
        const blazeface = await import("@tensorflow-models/blazeface")
        const faceModel = await blazeface.load()
        faceModelRef.current = faceModel

        if (cancelled) return

        setModelLoaded(true)
        setModelLoadingStatus("All models loaded")
      } catch (err) {
        console.error("[v0] Model loading error:", err)
        setModelLoadingStatus("Error loading models. Please refresh.")
        setError({
          kind: "models",
          message: "Detection models failed to load. Check network or browser WebGL support, then reload.",
        })
      }
    }

    loadModels()
    return () => {
      cancelled = true
    }
  }, [])

  // --- Audio ---
  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        audioCtxRef.current = new AudioCtx()
      } catch {}
    }
  }, [])

  const toggleSound = useCallback(() => {
    initAudio()
    setSoundOn((prev) => {
      const next = !prev
      soundOnRef.current = next
      return next
    })
  }, [initAudio])

  const playBuzzer = useCallback(() => {
    if (!soundOnRef.current) return
    const now = Date.now()
    if (now - lastBuzzerRef.current < 2000) return
    lastBuzzerRef.current = now

    try {
      initAudio()
      const ctx = audioCtxRef.current
      if (!ctx) return

      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          try {
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.frequency.value = 1200 + i * 200
            osc.type = "square"
            gain.gain.setValueAtTime(0.4, ctx.currentTime)
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2)
            osc.start(ctx.currentTime)
            osc.stop(ctx.currentTime + 0.2)
          } catch {}
        }, i * 250)
      }
    } catch {}
  }, [initAudio])

  // --- Helpers ---
  const alertMetaRef = useRef<
    Map<
      string,
      {
        personId?: string
        studentName?: string
        studentId?: string
        signal?: string
        confidence?: number
      }
    >
  >(new Map())

  const addAlert = useCallback(
    (
      type: CheatingAlert["type"],
      message: string,
      severity: CheatingAlert["severity"],
      confidence?: number,
      meta?: {
        personId?: string
        studentName?: string
        studentId?: string
        signal?: string
      },
    ) => {
      const id = Math.random().toString(36).substr(2, 9)
      const alert: CheatingAlert = {
        id,
        type,
        message,
        timestamp: new Date(),
        severity,
      }
      alertMetaRef.current.set(id, {
        ...meta,
        confidence,
        signal: meta?.signal ?? (type === "object" ? "SIGNAL: WEBCAM_OBJ" : type === "head_turning" ? "SIGNAL: GAZE_TRACK" : "SIGNAL: WEBCAM_CV"),
      })
      setAlerts((prev) => [alert, ...prev.slice(0, 29)])
      allAlertsRef.current = [alert, ...allAlertsRef.current]
      setTotalIncidents((prev) => prev + 1)
      if (severity === "critical") setCriticalAlerts((prev) => prev + 1)
    },
    [],
  )

  // --- Object Detection ---
  const runObjectDetection = useCallback(async () => {
    if (!cocoModelRef.current || !videoRef.current || !isMonitoring) return
    if (videoRef.current.readyState < 2) return

    try {
      const isClassroom = modeRef.current === "classroom"
      const predictions = await cocoModelRef.current.detect(videoRef.current, isClassroom ? 30 : 20, 0.15)
      const minPersonConf = isClassroom ? 0.45 : PERSON_MIN_CONFIDENCE
      const minPersonArea = isClassroom ? 3500 : PERSON_MIN_AREA

      // --- Count real persons ---
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const personPredictions = predictions.filter((p: any) => {
        if (p.class !== "person") return false
        if (p.score < minPersonConf) return false
        const area = p.bbox[2] * p.bbox[3]
        return area >= minPersonArea
      })

      // Use a rolling average for person count to prevent flickering
      personCountHistoryRef.current.push(personPredictions.length)
      if (personCountHistoryRef.current.length > 5) personCountHistoryRef.current.shift()
      const medianPersonCount = [...personCountHistoryRef.current].sort()[
        Math.floor(personCountHistoryRef.current.length / 2)
      ]
      setPeopleCount(medianPersonCount)

      if (isClassroom) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const boxes = personPredictions.map((p: any) => p.bbox as [number, number, number, number])
        const updatedTracks = classroomTrackerRef.current.updatePersons(boxes, Date.now())
        setTrackedPeople(updatedTracks)
      } else if (medianPersonCount > 1) {
        const key = "multiple_people"
        const tracked = trackedItemsRef.current.get(key)
        if (!tracked) {
          trackedItemsRef.current.set(key, { count: 1, lastSeen: Date.now(), alerted: false })
        } else {
          tracked.count++
          tracked.lastSeen = Date.now()
          if (tracked.count >= 5 && !tracked.alerted) {
            tracked.alerted = true
            playBuzzer()
            addAlert(
              "multiple_people",
              `WARNING: ${medianPersonCount} people detected in exam area`,
              "critical",
            )
            setTimeout(() => {
              tracked.alerted = false
              tracked.count = 0
            }, 15000)
          }
        }
      } else {
        const tracked = trackedItemsRef.current.get("multiple_people")
        if (tracked) tracked.count = Math.max(0, tracked.count - 1)
      }

      // --- Prohibited item detection ---
      const now = Date.now()
      const detected: DetectedItem[] = []

      for (const pred of predictions) {
        const config = PROHIBITED_CLASSES[pred.class]
        if (!config) continue
        if (pred.score < config.minConfidence) continue

        const key = pred.class
        const tracked = trackedItemsRef.current.get(key)

        if (!tracked) {
          trackedItemsRef.current.set(key, { count: 1, lastSeen: now, alerted: false })
        } else {
          tracked.count++
          tracked.lastSeen = now

          // Require 3 frames for a confirmed detection to avoid false positives
          if (tracked.count >= 3) {
            detected.push({
              label: config.label,
              rawClass: pred.class,
              confidence: pred.score,
              bbox: pred.bbox,
              frameCount: tracked.count,
            })

            if (!tracked.alerted) {
              tracked.alerted = true
              playBuzzer()
              const owner = isClassroom ? classroomTrackerRef.current.associateObject(pred.bbox) : null
              const ownerSuffix = owner ? ` (${owner.label} · ${owner.studentId ?? owner.id})` : ""
              const msg = `PROHIBITED: ${config.label} detected (${(pred.score * 100).toFixed(0)}% confidence)${ownerSuffix}`
              if (owner) {
                classroomTrackerRef.current.recordIncident(owner.id, "critical", `${config.label} detected`)
                setTrackedPeople(classroomTrackerRef.current.snapshot())
              }
              addAlert("object", msg, "critical", pred.score, owner ? {
                personId: owner.id,
                studentName: owner.label,
                studentId: owner.studentId,
                signal: "SIGNAL: WEBCAM_OBJ",
              } : undefined)
              // Allow re-alert after 30 seconds
              setTimeout(() => {
                tracked.alerted = false
                tracked.count = 0
              }, 30000)
            }
          }
        }
      }

      // Decay items not seen this frame
      for (const [key, tracked] of trackedItemsRef.current.entries()) {
        if (key === "multiple_people") continue
        const config = PROHIBITED_CLASSES[key]
        if (!config) continue
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const wasSeen = predictions.some(
          (p: { class: string; score: number }) => p.class === key && p.score >= config.minConfidence,
        )
        if (!wasSeen) {
          tracked.count = Math.max(0, tracked.count - 1)
          if (tracked.count === 0 && now - tracked.lastSeen > 3000) {
            trackedItemsRef.current.delete(key)
          }
        }
      }

      setConfirmedDetections(detected)
    } catch (err) {
      console.error("[v0] Object detection error:", err)
    }
  }, [isMonitoring, playBuzzer, addAlert])

  // --- Face/Head Detection ---
  const runFaceDetection = useCallback(async () => {
    if (!faceModelRef.current || !videoRef.current || !isMonitoring) return
    if (videoRef.current.readyState < 2) return

    try {
      const rawFaces = await faceModelRef.current.estimateFaces(videoRef.current, false)

      // Use a lower threshold for face detection confidence
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const faces = rawFaces.filter((f: any) => {
        const prob = f.probability?.[0] ?? 0
        return prob >= 0.70
      })

      if (faces.length === 0) {
        noFaceCountRef.current++

        // Only flag "no face" after 10 consecutive frames (2.5 seconds)
        if (noFaceCountRef.current > 10) {
          setHeadPose(null)
          // Don't reset head timer immediately -- person may have just looked away
        }
        return
      }

      if (modeRef.current === "classroom") {
        // Multi-person head pose tracking per detected face
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const normalizedFaces = faces.map((f: any) => ({
          topLeft: f.topLeft as [number, number],
          bottomRight: f.bottomRight as [number, number],
          landmarks: (f.landmarks || []) as number[][],
        }))
        const headAlerts = classroomTrackerRef.current.updateFaces(normalizedFaces, Date.now())
        for (const ha of headAlerts) {
          playBuzzer()
          const msg = `SUSPICIOUS: Head turned ${ha.direction} for 30+ seconds (${ha.person.label} · ${ha.person.studentId ?? ha.person.id})`
          classroomTrackerRef.current.recordIncident(
            ha.person.id,
            "critical",
            `Head turned ${ha.direction}`,
          )
          addAlert("head_turning", msg, "critical", undefined, {
            personId: ha.person.id,
            studentName: ha.person.label,
            studentId: ha.person.studentId,
            signal: "SIGNAL: GAZE_TRACK",
          })
        }
        setTrackedPeople(classroomTrackerRef.current.snapshot())
        return
      }

      noFaceCountRef.current = 0
      const face = faces[0]
      const landmarks = face.landmarks as number[][]

      if (!landmarks || landmarks.length < 3) return

      const leftEye = landmarks[0]
      const rightEye = landmarks[1]
      const nose = landmarks[2]

      const eyeCenterX = (leftEye[0] + rightEye[0]) / 2
      const eyeDistance = Math.abs(rightEye[0] - leftEye[0])

      if (eyeDistance < 5) return // Too close together, unreliable

      const noseOffset = nose[0] - eyeCenterX
      const angle = (noseOffset / eyeDistance) * 90

      // --- Gaze Detection ---
      // Calculate vertical gaze from nose-to-eye vertical distance
      const eyeCenterY = (leftEye[1] + rightEye[1]) / 2
      const verticalOffset = nose[1] - eyeCenterY
      const verticalRatio = verticalOffset / eyeDistance

      let gazeDirection: HeadPoseResult["gazeDirection"] = "center"
      let gazeConfidence = 0.5

      // Horizontal gaze from nose position
      if (Math.abs(angle) < 12) {
        gazeDirection = "center"
        gazeConfidence = 1.0 - Math.abs(angle) / 12
      } else {
        gazeDirection = "looking_away"
        gazeConfidence = Math.min(Math.abs(angle) / 30, 1.0)
      }

      // Vertical gaze adjustment
      if (verticalRatio > 0.3) {
        gazeDirection = "looking_down"
        gazeConfidence = Math.min(verticalRatio / 0.5, 1.0)
      } else if (verticalRatio < -0.15) {
        gazeDirection = "looking_up"
        gazeConfidence = Math.min(Math.abs(verticalRatio) / 0.3, 1.0)
      }

      let position: HeadPoseResult["position"] = "normal"
      // Use 12 degrees as threshold -- more sensitive
      if (angle > 12) position = "turning_right"
      else if (angle < -12) position = "turning_left"

      setHeadPose({ position, angle, gazeDirection, gazeConfidence })

      // --- 30 second head turning logic ---
      if (position === "turning_left" || position === "turning_right") {
        headNormalStartRef.current = null

        if (!suspiciousHeadStartRef.current) {
          suspiciousHeadStartRef.current = Date.now()
        }

        const duration = Date.now() - suspiciousHeadStartRef.current
        headTimerRef.current = duration

        if (duration >= HEAD_TURNING_THRESHOLD) {
          playBuzzer()
          addAlert(
            "head_turning",
            `SUSPICIOUS: Head turned ${position === "turning_left" ? "LEFT" : "RIGHT"} for 30+ seconds`,
            "critical",
          )
          // Reset timer to allow another alert
          suspiciousHeadStartRef.current = Date.now()
        }
      } else {
        // Head is normal -- but use hysteresis before resetting
        if (suspiciousHeadStartRef.current) {
          if (!headNormalStartRef.current) {
            headNormalStartRef.current = Date.now()
          }
          const normalDuration = Date.now() - headNormalStartRef.current
          if (normalDuration >= HEAD_NORMAL_RESET_TIME) {
            suspiciousHeadStartRef.current = null
            headTimerRef.current = 0
            headNormalStartRef.current = null
          }
        }
      }
    } catch (err) {
      console.error("[v0] Face detection error:", err)
    }
  }, [isMonitoring, playBuzzer, addAlert])

  // --- Draw bounding boxes ---
  const drawOverlay = useCallback(() => {
    if (!canvasRef.current || !videoRef.current) return
    const canvas = canvasRef.current
    const video = videoRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (modeRef.current === "classroom") {
      for (const person of trackedPeople) {
        const [x, y, w, h] = person.bbox
        const color =
          person.status === "critical"
            ? "#ff3b4e"
            : person.status === "suspicious"
              ? "#ffb829"
              : "#2fd4a7"
        ctx.strokeStyle = color
        ctx.lineWidth = person.status === "clear" ? 1.5 : 2.5
        drawCornerBrackets(ctx, x, y, w, h, 14)

        const tag = `${person.id} · ${person.label}`
        ctx.font = "600 11px Inter, sans-serif"
        const tw = ctx.measureText(tag).width
        ctx.fillStyle = "rgba(0, 0, 0, 0.78)"
        ctx.fillRect(x, Math.max(0, y - 22), tw + 10, 20)
        ctx.fillStyle = color
        ctx.fillText(tag, x + 5, Math.max(14, y - 8))
      }
    }

    for (const det of confirmedDetections) {
      const [x, y, w, h] = det.bbox

      ctx.strokeStyle = overlayStyle.strokeColor
      ctx.lineWidth = overlayStyle.lineWidth
      if (overlayStyle.cornerOnly) {
        drawCornerBrackets(ctx, x, y, w, h, 18)
      } else {
        ctx.strokeRect(x, y, w, h)
      }

      const label = `${det.label} ${(det.confidence * 100).toFixed(0)}%`
      ctx.font = overlayStyle.font
      const textWidth = ctx.measureText(label).width
      ctx.fillStyle = overlayStyle.labelBgColor
      ctx.fillRect(x, y - 28, textWidth + 12, 28)

      ctx.fillStyle = overlayStyle.labelTextColor
      ctx.fillText(label, x + 6, y - 8)
    }
  }, [confirmedDetections, overlayStyle, trackedPeople])

  // --- Update overall status ---
  useEffect(() => {
    if (confirmedDetections.length > 0) {
      setOverallStatus("cheating")
    } else if (
      headPose &&
      (headPose.position === "turning_left" || headPose.position === "turning_right")
    ) {
      setOverallStatus("suspicious")
    } else {
      setOverallStatus("normal")
    }
  }, [confirmedDetections, headPose])

  // --- Main detection loop ---
  useEffect(() => {
    if (!isMonitoring || !modelLoaded) return

    const interval = setInterval(() => {
      runObjectDetection()
      runFaceDetection()
      drawOverlay()
    }, DETECTION_INTERVAL)

    return () => clearInterval(interval)
  }, [isMonitoring, modelLoaded, runObjectDetection, runFaceDetection, drawOverlay])

  // --- Camera ---
  const handleStartMonitoring = useCallback(() => {
    if (!modelLoaded) return
    setFormMode("single")
    setFormRoomName("")
    setFormRosterText("")
    setFormStudentName("")
    setFormInvigilatorName("")
    setFormError("")
    setShowSessionForm(true)
  }, [modelLoaded])

  const handleSessionFormSubmit = useCallback(async () => {
    if (formMode === "single" && !formStudentName.trim()) {
      setFormError("Please enter the student name.")
      return
    }
    if (formMode === "classroom" && !formRoomName.trim()) {
      setFormError("Please enter the room or exam title.")
      return
    }
    if (!formInvigilatorName.trim()) {
      setFormError("Please enter the invigilator name.")
      return
    }
    modeRef.current = formMode
    setMode(formMode)
    setRoomName(formRoomName.trim())
    setStudentName(
      formMode === "classroom"
        ? formRoomName.trim()
        : formStudentName.trim(),
    )
    setInvigilatorName(formInvigilatorName.trim())
    classroomTrackerRef.current.reset(formMode === "classroom" ? formRosterText : "")
    setTrackedPeople([])
    setShowSessionForm(false)
    setError(undefined)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "environment" },
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setSessionStart(new Date())
        allAlertsRef.current = []
        setIsMonitoring(true)
        initAudio()
      }
    } catch (err) {
      console.error("[v0] Camera error:", err)
      setError({
        kind: "camera",
        message: "Camera access is blocked or unavailable. Allow it in the address bar, then try again.",
      })
    }
  }, [formMode, formRoomName, formRosterText, formStudentName, formInvigilatorName, initAudio])

  const handleStopMonitoring = useCallback(() => {
    setIsMonitoring(false)
    if (videoRef.current?.srcObject) {
      ;(videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop())
    }
    suspiciousHeadStartRef.current = null
    headTimerRef.current = 0
    headNormalStartRef.current = null
    noFaceCountRef.current = 0
    trackedItemsRef.current.clear()
    personCountHistoryRef.current = []
    classroomTrackerRef.current.reset()
  }, [])

  const handleClearRecords = useCallback(() => {
    lastClearBackupRef.current = {
      alerts,
      totalIncidents,
      criticalAlerts,
    }
    setAlerts([])
    setConfirmedDetections([])
    setTotalIncidents(0)
    setCriticalAlerts(0)
    setPeopleCount(0)
    setHeadPose(null)
    setOverallStatus("normal")
    suspiciousHeadStartRef.current = null
    headTimerRef.current = 0
    headNormalStartRef.current = null
    noFaceCountRef.current = 0
    trackedItemsRef.current.clear()
    personCountHistoryRef.current = []
    setTrackedPeople([])
    classroomTrackerRef.current.reset()
  }, [alerts, totalIncidents, criticalAlerts])

  const handleRestoreLastClear = useCallback(() => {
    const backup = lastClearBackupRef.current
    if (!backup) return
    setAlerts(backup.alerts)
    setTotalIncidents(backup.totalIncidents)
    setCriticalAlerts(backup.criticalAlerts)
    lastClearBackupRef.current = null
  }, [])

  const handleCapturePhoto = useCallback(() => {
    if (!videoRef.current) return
    captureVideoFrame(
      videoRef.current,
      confirmedDetections,
      overallStatus,
      (blob, width, height) => {
        setLastCapture({ at: Date.now(), blob, width, height })
      },
    )
  }, [confirmedDetections, overallStatus])

  const handleExportExcel = useCallback(async () => {
    await exportSessionToExcel({
      alerts: allAlertsRef.current,
      studentName,
      invigilatorName,
      sessionStart,
      totalIncidents,
      criticalAlerts,
      peopleCount,
      overallStatus,
    })
  }, [
    studentName,
    invigilatorName,
    sessionStart,
    totalIncidents,
    criticalAlerts,
    peopleCount,
    overallStatus,
  ])

  const handleExportPDF = useCallback(async () => {
    await exportSessionToPDF({
      alerts: allAlertsRef.current,
      studentName,
      invigilatorName,
      sessionStart,
      totalIncidents,
      criticalAlerts,
      peopleCount,
      overallStatus,
    })
  }, [
    studentName,
    invigilatorName,
    sessionStart,
    totalIncidents,
    criticalAlerts,
    peopleCount,
    overallStatus,
  ])

  const headTurningSeconds = Math.floor(headTimerRef.current / 1000)
  const headTurningProgress = Math.min((headTimerRef.current / HEAD_TURNING_THRESHOLD) * 100, 100)

  const mappedIncidents: Alert[] = useMemo(
    () =>
      alerts.map((a) => {
        const meta = alertMetaRef.current.get(a.id)
        return {
          id: a.id,
          at: a.timestamp.getTime(),
          message: a.message,
          severity: deriveDisplaySeverity(a.message),
          type: a.type,
          rawSeverity: a.severity,
          personId: meta?.personId,
          studentName: meta?.studentName,
          studentId: meta?.studentId,
          signal: meta?.signal,
          confidence: meta?.confidence,
        }
      }),
    [alerts],
  )

  const headLabel = !headPose
    ? "NO FACE"
    : headPose.position === "normal"
      ? "NORMAL"
      : headPose.position === "turning_left"
        ? "TURNING LEFT"
        : "TURNING RIGHT"

  const stateLabel =
    overallStatus === "normal"
      ? "NORMAL"
      : overallStatus === "suspicious"
        ? "SUSPICIOUS"
        : "CRITICAL"

  const snapshot: ProctorSnapshot = {
    mode,
    roomName,
    trackedPeople,
    modelsReady: modelLoaded,
    modelLoadingStatus,
    monitoring: isMonitoring,
    overallStatus,
    stateLabel,
    headPose,
    headLabel,
    headAngleDeg: headPose?.angle ?? 0,
    headTurningSeconds,
    headTurningProgress,
    people: peopleCount,
    incidents: mappedIncidents,
    totalIncidents,
    criticalCount: criticalAlerts,
    confirmedDetections,
    soundOn,
    startedAt: sessionStart?.getTime(),
    studentName,
    invigilatorName,
    sessionFormOpen: showSessionForm,
    formMode,
    formRoomName,
    formRosterText,
    formStudentName,
    formInvigilatorName,
    formError,
    lastCapture,
    error,
  }

  const actions: ProctorActions = useMemo(
    () => ({
      start: handleStartMonitoring,
      stop: handleStopMonitoring,
      clear: handleClearRecords,
      restoreLastClear: handleRestoreLastClear,
      toggleSound,
      initAudio,
      capture: handleCapturePhoto,
      exportExcel: handleExportExcel,
      exportPdf: handleExportPDF,
      setFormMode,
      setFormRoomName,
      setFormRosterText,
      setFormStudentName,
      setFormInvigilatorName,
      submitSessionForm: handleSessionFormSubmit,
      closeSessionForm: () => setShowSessionForm(false),
      clearError: () => setError(undefined),
    }),
    [
      handleStartMonitoring,
      handleStopMonitoring,
      handleClearRecords,
      handleRestoreLastClear,
      toggleSound,
      initAudio,
      handleCapturePhoto,
      handleExportExcel,
      handleExportPDF,
      handleSessionFormSubmit,
    ],
  )

  return {
    snapshot,
    actions,
    videoRef,
    canvasRef,
    raw: {
      alerts,
      sessionStart,
      allAlertsRef,
    },
  }
}
