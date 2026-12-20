// Frozen detection constants extracted verbatim from app/page.tsx.
export const HEAD_TURNING_THRESHOLD = 30000 // 30 seconds
export const HEAD_NORMAL_RESET_TIME = 3000
export const DETECTION_INTERVAL = 250

// COCO-SSD classes that are prohibited in exam
// NOTE: COCO-SSD does NOT detect smartwatches or earbuds - use Python YOLOv8 for those
export const PROHIBITED_CLASSES: Record<string, { minConfidence: number; label: string }> = {
  "cell phone": { minConfidence: 0.15, label: "MOBILE PHONE" }, // Very low threshold for phones
  remote: { minConfidence: 0.20, label: "MOBILE PHONE" }, // Phones often misclassified as remotes
  laptop: { minConfidence: 0.50, label: "LAPTOP" },
  keyboard: { minConfidence: 0.55, label: "KEYBOARD" },
  book: { minConfidence: 0.50, label: "BOOK / CHEAT SHEET" },
  mouse: { minConfidence: 0.50, label: "ELECTRONIC DEVICE" },
  // REMOVED: "tv" and "monitor" - these are classroom equipment, not cheating tools
}

// Person detection requires higher confidence to prevent ghost detections
export const PERSON_MIN_CONFIDENCE = 0.70
export const PERSON_MIN_AREA = 15000 // minimum bounding box area to count as a real person

export interface DetectionOverlayStyle {
  strokeColor: string
  lineWidth: number
  labelBgColor: string
  labelTextColor: string
  font: string
  cornerOnly: boolean
}

export const BASELINE_OVERLAY_STYLE: DetectionOverlayStyle = {
  strokeColor: "#FF0000",
  lineWidth: 4,
  labelBgColor: "#FF0000",
  labelTextColor: "#FFFFFF",
  font: "bold 16px Arial",
  cornerOnly: false,
}

export const ARGUS_OVERLAY_STYLE: DetectionOverlayStyle = {
  strokeColor: "#ff3b4e",
  lineWidth: 2,
  labelBgColor: "rgba(255, 59, 78, 0.88)",
  labelTextColor: "#ffffff",
  font: "600 12px Inter, sans-serif",
  cornerOnly: true,
}
