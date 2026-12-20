import { HEAD_NORMAL_RESET_TIME, HEAD_TURNING_THRESHOLD } from "./constants"
import type { HeadPoseResult, TrackedPerson } from "./types"

export interface RosterStudent {
  name: string
  studentId: string
}

interface InternalTrack {
  id: string
  seatNumber: number
  label: string
  studentId: string
  bbox: [number, number, number, number]
  headPosition: HeadPoseResult["position"]
  headAngleDeg: number
  headTurningStart: number | null
  headNormalStart: number | null
  headTimerMs: number
  status: TrackedPerson["status"]
  incidentCount: number
  criticalCount: number
  lastEvent?: string
  lastSeenAt: number
}

export function parseRosterText(raw: string): RosterStudent[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  return lines.map((line, idx) => {
    const parts = line.split(/[|,;\t]/).map((p) => p.trim()).filter(Boolean)
    const name = parts[0] || `Student ${idx + 1}`
    const studentId = parts[1] || `STU-${String(idx + 1).padStart(3, "0")}`
    return { name, studentId }
  })
}

function bboxIoU(
  a: [number, number, number, number],
  b: [number, number, number, number],
): number {
  const ax2 = a[0] + a[2]
  const ay2 = a[1] + a[3]
  const bx2 = b[0] + b[2]
  const by2 = b[1] + b[3]
  const ix = Math.max(0, Math.min(ax2, bx2) - Math.max(a[0], b[0]))
  const iy = Math.max(0, Math.min(ay2, by2) - Math.max(a[1], b[1]))
  const inter = ix * iy
  if (inter <= 0) return 0
  const union = a[2] * a[3] + b[2] * b[3] - inter
  return union > 0 ? inter / union : 0
}

function centerOf(b: [number, number, number, number]): [number, number] {
  return [b[0] + b[2] / 2, b[1] + b[3] / 2]
}

function distance(a: [number, number], b: [number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

/**
 * Tracks 1-20+ people in a single classroom camera feed using IoU + centroid matching
 * and maintains independent head-pose timers and incident counters per person.
 */
export class ClassroomTracker {
  private tracks: InternalTrack[] = []
  private nextSeat = 1
  private roster: RosterStudent[] = []
  private readonly graceMs = 4500

  reset(rosterText = "") {
    this.tracks = []
    this.nextSeat = 1
    this.roster = parseRosterText(rosterText)
  }

  updatePersons(boxes: Array<[number, number, number, number]>, now: number): TrackedPerson[] {
    const matchedTrackIndices = new Set<number>()
    const matchedBoxIndices = new Set<number>()

    // Sort left-to-right on initial detection so seat numbering feels natural
    const sortedBoxes = [...boxes].sort((a, b) => a[0] - b[0])

    for (let bi = 0; bi < sortedBoxes.length; bi++) {
      const box = sortedBoxes[bi]
      const bc = centerOf(box)
      let bestIdx = -1
      let bestScore = -Infinity

      for (let ti = 0; ti < this.tracks.length; ti++) {
        if (matchedTrackIndices.has(ti)) continue
        const track = this.tracks[ti]
        const iou = bboxIoU(track.bbox, box)
        const dist = distance(centerOf(track.bbox), bc)
        const maxDim = Math.max(track.bbox[2], track.bbox[3], 80)

        if (iou > 0.15 || dist < maxDim * 0.9) {
          const score = iou * 2 - dist / (maxDim * 2)
          if (score > bestScore) {
            bestScore = score
            bestIdx = ti
          }
        }
      }

      if (bestIdx >= 0) {
        matchedTrackIndices.add(bestIdx)
        matchedBoxIndices.add(bi)
        this.tracks[bestIdx].bbox = box
        this.tracks[bestIdx].lastSeenAt = now
      }
    }

    // Create new tracks for unmatched person boxes
    for (let bi = 0; bi < sortedBoxes.length; bi++) {
      if (matchedBoxIndices.has(bi)) continue
      const seat = this.nextSeat++
      const rosterEntry = this.roster[seat - 1]
      const id = `P-${String(seat).padStart(2, "0")}`
      this.tracks.push({
        id,
        seatNumber: seat,
        label: rosterEntry ? rosterEntry.name : `Seat ${String(seat).padStart(2, "0")}`,
        studentId: rosterEntry ? rosterEntry.studentId : id,
        bbox: sortedBoxes[bi],
        headPosition: "normal",
        headAngleDeg: 0,
        headTurningStart: null,
        headNormalStart: null,
        headTimerMs: 0,
        status: "clear",
        incidentCount: 0,
        criticalCount: 0,
        lastSeenAt: now,
      })
    }

    // Prune tracks missing beyond grace window unless they already have incidents
    this.tracks = this.tracks.filter(
      (t) => now - t.lastSeenAt <= this.graceMs || t.incidentCount > 0,
    )

    return this.snapshot(now)
  }

  associateObject(objectBbox: [number, number, number, number]): TrackedPerson | null {
    if (this.tracks.length === 0) return null
    const oc = centerOf(objectBbox)
    let best: InternalTrack | null = null
    let bestDist = Infinity

    for (const track of this.tracks) {
      const [px, py, pw, ph] = track.bbox
      const expanded: [number, number, number, number] = [px - 40, py - 20, pw + 80, ph + 60]
      if (bboxIoU(expanded, objectBbox) > 0) {
        const d = distance(centerOf(track.bbox), oc)
        if (d < bestDist) {
          bestDist = d
          best = track
        }
      }
    }

    if (!best) {
      for (const track of this.tracks) {
        const d = distance(centerOf(track.bbox), oc)
        if (d < bestDist && d < 220) {
          bestDist = d
          best = track
        }
      }
    }

    return best ? this.toPublic(best) : null
  }

  updateFaces(
    faces: Array<{
      topLeft: [number, number]
      bottomRight: [number, number]
      landmarks: number[][]
    }>,
    now: number,
  ): Array<{ person: TrackedPerson; direction: "LEFT" | "RIGHT"; angle: number }> {
    const alerts: Array<{ person: TrackedPerson; direction: "LEFT" | "RIGHT"; angle: number }> = []
    const updatedTrackIds = new Set<string>()

    for (const face of faces) {
      if (!face.landmarks || face.landmarks.length < 3) continue
      const leftEye = face.landmarks[0]
      const rightEye = face.landmarks[1]
      const nose = face.landmarks[2]
      const eyeDistance = Math.abs(rightEye[0] - leftEye[0])
      if (eyeDistance < 4) continue

      const eyeCenterX = (leftEye[0] + rightEye[0]) / 2
      const angle = ((nose[0] - eyeCenterX) / eyeDistance) * 90
      let position: HeadPoseResult["position"] = "normal"
      if (angle > 14) position = "turning_right"
      else if (angle < -14) position = "turning_left"

      const fx = (face.topLeft[0] + face.bottomRight[0]) / 2
      const fy = (face.topLeft[1] + face.bottomRight[1]) / 2

      // Find enclosing or nearest person track
      let owner: InternalTrack | null = null
      let bestDist = Infinity
      for (const track of this.tracks) {
        const [px, py, pw, ph] = track.bbox
        const inside = fx >= px - 20 && fx <= px + pw + 20 && fy >= py - 20 && fy <= py + ph * 0.65
        if (inside) {
          const d = Math.hypot(fx - (px + pw / 2), fy - (py + ph * 0.25))
          if (d < bestDist) {
            bestDist = d
            owner = track
          }
        }
      }

      if (!owner) continue
      updatedTrackIds.add(owner.id)
      owner.headPosition = position
      owner.headAngleDeg = angle

      if (position === "turning_left" || position === "turning_right") {
        owner.headNormalStart = null
        if (!owner.headTurningStart) owner.headTurningStart = now
        owner.headTimerMs = now - owner.headTurningStart

        if (owner.status === "clear" && owner.headTimerMs >= 4000) {
          owner.status = "suspicious"
        }

        if (owner.headTimerMs >= HEAD_TURNING_THRESHOLD) {
          owner.headTurningStart = now
          owner.headTimerMs = 0
          alerts.push({
            person: this.toPublic(owner),
            direction: position === "turning_left" ? "LEFT" : "RIGHT",
            angle,
          })
        }
      } else if (owner.headTurningStart) {
        if (!owner.headNormalStart) owner.headNormalStart = now
        if (now - owner.headNormalStart >= HEAD_NORMAL_RESET_TIME) {
          owner.headTurningStart = null
          owner.headNormalStart = null
          owner.headTimerMs = 0
          if (owner.criticalCount === 0 && owner.incidentCount === 0) {
            owner.status = "clear"
          }
        }
      }
    }

    return alerts
  }

  recordIncident(personId: string, severity: "suspicious" | "critical", eventText: string) {
    const track = this.tracks.find((t) => t.id === personId)
    if (!track) return
    track.incidentCount += 1
    if (severity === "critical") {
      track.criticalCount += 1
      track.status = "critical"
    } else if (track.status === "clear") {
      track.status = "suspicious"
    }
    track.lastEvent = eventText
  }

  snapshot(now = Date.now()): TrackedPerson[] {
    return this.tracks
      .filter((t) => now - t.lastSeenAt <= this.graceMs || t.incidentCount > 0)
      .map((t) => this.toPublic(t))
  }

  private toPublic(t: InternalTrack): TrackedPerson {
    return {
      id: t.id,
      seatNumber: t.seatNumber,
      label: t.label,
      studentId: t.studentId,
      bbox: t.bbox,
      headPosition: t.headPosition,
      headAngleDeg: t.headAngleDeg,
      headTurningSeconds: Math.floor(t.headTimerMs / 1000),
      status: t.status,
      incidentCount: t.incidentCount,
      criticalCount: t.criticalCount,
      lastEvent: t.lastEvent,
      lastSeenAt: t.lastSeenAt,
    }
  }
}
