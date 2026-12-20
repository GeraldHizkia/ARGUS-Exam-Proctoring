import { type NextRequest, NextResponse } from "next/server"

interface Detection {
  class: string
  confidence: number
  bbox: [number, number, number, number]
  is_cheating: boolean
}

interface HeadPose {
  status: string
  pose: string
  yaw: number
  pitch: number
  isSuspicious?: boolean
}

const DETECTION_CLASSES = ["mobile phone", "smartphone", "smartwatch", "tablet", "earbuds"]

const detectionHistory = new Map<string, number>()
let frameCounter = 0

async function detectObjects(imageBuffer: Buffer): Promise<{
  detections: Detection[]
  head_pose: HeadPose
  is_cheating: boolean
  cheating_reasons: string[]
}> {
  // Simulate head pose detection
  const headPoses = ["normal", "normal", "normal", "normal", "turning_head"]
  const randomPose = headPoses[Math.floor(Math.random() * headPoses.length)]

  const head_pose: HeadPose = {
    status: "face_detected",
    pose: randomPose,
    yaw: Math.random() * 40 - 20,
    pitch: Math.random() * 30 - 15,
    isSuspicious: randomPose !== "normal",
  }

  const detections: Detection[] = []
  const cheating_reasons: string[] = []

  const shouldDetect = Math.random() > 0.6 // 40% detection rate for demo purposes
  let is_cheating = false

  frameCounter++

  if (shouldDetect) {
    const numDetections = Math.floor(Math.random() * 2) + 1

    for (let i = 0; i < numDetections; i++) {
      const randomClass = DETECTION_CLASSES[Math.floor(Math.random() * DETECTION_CLASSES.length)]
      const detectionKey = `${randomClass}_${Math.floor(frameCounter / 10)}`

      const currentCount = detectionHistory.get(detectionKey) || 0
      detectionHistory.set(detectionKey, currentCount + 1)

      if (currentCount >= 1) {
        const confidence = 0.75 + Math.random() * 0.25 // Higher confidence range

        detections.push({
          class: randomClass,
          confidence: confidence,
          bbox: [
            Math.floor(Math.random() * 400) + 100,
            Math.floor(Math.random() * 300) + 100,
            Math.floor(Math.random() * 150) + 80,
            Math.floor(Math.random() * 150) + 80,
          ],
          is_cheating: true,
        })

        cheating_reasons.push(`${randomClass.toUpperCase()} detected with ${(confidence * 100).toFixed(1)}% confidence`)
        is_cheating = true
      }
    }
  }

  if (detectionHistory.size > 50) {
    const oldestKey = Array.from(detectionHistory.keys())[0]
    detectionHistory.delete(oldestKey)
  }

  return {
    detections,
    head_pose,
    is_cheating,
    cheating_reasons,
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const frame = formData.get("frame") as Blob

    if (!frame) {
      return NextResponse.json({ error: "No frame provided" }, { status: 400 })
    }

    const arrayBuffer = await frame.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Perform object detection
    const result = await detectObjects(buffer)

    return NextResponse.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[v0] Detection API error:", error)
    return NextResponse.json({ error: "Detection failed" }, { status: 500 })
  }
}
