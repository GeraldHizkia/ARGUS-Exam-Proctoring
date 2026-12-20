export interface DetectedItem {
  label: string
  rawClass: string
  confidence: number
  bbox: [number, number, number, number]
  frameCount: number
}

export interface HeadPoseResult {
  position: "normal" | "turning_left" | "turning_right"
  angle: number
  gazeDirection?: "center" | "looking_away" | "looking_down" | "looking_up"
  gazeConfidence?: number
}

export interface CheatingAlert {
  id: string
  type: "object" | "head_turning" | "multiple_people" | "no_face"
  message: string
  timestamp: Date
  severity: "critical" | "high" | "medium"
}

export type Severity = "info" | "suspicious" | "critical"

export interface Alert {
  id: string
  at: number
  message: string // verbatim
  severity: Severity
  type: CheatingAlert["type"]
  rawSeverity: CheatingAlert["severity"]
}

export interface ProctorError {
  kind: "camera" | "models" | "unknown"
  message: string
}

export interface ProctorSnapshot {
  modelsReady: boolean
  modelLoadingStatus: string
  monitoring: boolean
  overallStatus: "normal" | "suspicious" | "cheating"
  stateLabel: string
  headPose: HeadPoseResult | null
  headLabel: string
  headAngleDeg: number
  headTurningSeconds: number
  headTurningProgress: number
  people: number
  incidents: Alert[]
  totalIncidents: number
  criticalCount: number
  confirmedDetections: DetectedItem[]
  soundOn: boolean
  startedAt?: number
  studentName: string
  invigilatorName: string
  sessionFormOpen: boolean
  formStudentName: string
  formInvigilatorName: string
  formError: string
  lastCapture?: { at: number; blob: Blob; width: number; height: number }
  error?: ProctorError
}

export interface ProctorActions {
  start(): void
  stop(): void
  clear(): void
  restoreLastClear?(): void
  toggleSound(): void
  initAudio(): void
  capture(): void
  exportExcel(): void
  exportPdf(): void
  setFormStudentName(name: string): void
  setFormInvigilatorName(name: string): void
  submitSessionForm(): Promise<void>
  closeSessionForm(): void
  clearError(): void
}

export function deriveDisplaySeverity(message: string): Severity {
  if (
    message.startsWith("CRITICAL:") ||
    message.startsWith("PROHIBITED:") ||
    message.startsWith("WARNING:")
  ) {
    return "critical"
  }
  if (message.startsWith("SUSPICIOUS:")) {
    return "suspicious"
  }
  return "info"
}
