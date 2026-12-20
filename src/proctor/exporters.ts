import type { CheatingAlert, DetectedItem } from "./types"

export interface ExportSessionInput {
  alerts: CheatingAlert[]
  studentName: string
  invigilatorName: string
  sessionStart: Date | null
  sessionEnd?: Date
  totalIncidents: number
  criticalAlerts: number
  peopleCount: number
  overallStatus: "normal" | "suspicious" | "cheating"
}

export function formatSessionTime(date: Date): string {
  return date.toLocaleTimeString()
}

export function buildExcelData(input: ExportSessionInput) {
  const sessionEnd = input.sessionEnd ?? new Date()
  const rows = input.alerts.map((a, i) => ({
    "#": input.alerts.length - i,
    Timestamp: a.timestamp.toLocaleString(),
    Severity: a.severity.toUpperCase(),
    Type: a.type.replace(/_/g, " ").toUpperCase(),
    Message: a.message,
  }))

  const summaryRows = [
    ["Session Report - AI Exam Proctoring System"],
    [],
    ["Student Name", input.studentName || "N/A"],
    ["Invigilator Name", input.invigilatorName || "N/A"],
    [],
    ["Session Start", input.sessionStart?.toLocaleString() ?? "N/A"],
    ["Session End", sessionEnd.toLocaleString()],
    ["Total Incidents", input.totalIncidents],
    ["Critical Alerts", input.criticalAlerts],
    ["People Detected", input.peopleCount],
    ["Overall Status", input.overallStatus.toUpperCase()],
    [],
  ]

  const alertRows =
    rows.length > 0
      ? rows
      : [{ "#": "-", Timestamp: "-", Severity: "No incidents", Type: "-", Message: "-" }]

  return { summaryRows, alertRows, sessionEnd }
}

export async function exportSessionToExcel(input: ExportSessionInput) {
  const XLSX = await import("xlsx")
  const { summaryRows, alertRows } = buildExcelData(input)

  const wb = XLSX.utils.book_new()

  const summaryWs = XLSX.utils.aoa_to_sheet(summaryRows)
  summaryWs["!cols"] = [{ wch: 20 }, { wch: 30 }]
  XLSX.utils.book_append_sheet(wb, summaryWs, "Summary")

  const alertsWs = XLSX.utils.json_to_sheet(alertRows)
  alertsWs["!cols"] = [{ wch: 5 }, { wch: 22 }, { wch: 12 }, { wch: 18 }, { wch: 60 }]
  XLSX.utils.book_append_sheet(wb, alertsWs, "Alert Log")

  XLSX.writeFile(
    wb,
    `exam-${input.studentName.replace(/\s+/g, "-") || "session"}-${Date.now()}.xlsx`,
  )
}

export function buildPdfData(input: ExportSessionInput) {
  const sessionEnd = input.sessionEnd ?? new Date()
  const summaryBody = [
    ["Student Name", input.studentName || "N/A"],
    ["Invigilator Name", input.invigilatorName || "N/A"],
    ["Session Start", input.sessionStart?.toLocaleString() ?? "N/A"],
    ["Session End", sessionEnd.toLocaleString()],
    ["Total Incidents", String(input.totalIncidents)],
    ["Critical Alerts", String(input.criticalAlerts)],
    ["People Detected", String(input.peopleCount)],
    ["Overall Status", input.overallStatus.toUpperCase()],
  ]

  const tableRows =
    input.alerts.length > 0
      ? input.alerts.map((a, i) => [
          String(input.alerts.length - i),
          a.timestamp.toLocaleTimeString(),
          a.severity.toUpperCase(),
          a.type.replace(/_/g, " ").toUpperCase(),
          a.message,
        ])
      : [["—", "—", "—", "—", "No incidents recorded"]]

  return { sessionEnd, summaryBody, tableRows }
}

export async function exportSessionToPDF(input: ExportSessionInput) {
  const { default: jsPDF } = await import("jspdf")
  const { default: autoTable } = await import("jspdf-autotable")

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
  const { sessionEnd, summaryBody, tableRows } = buildPdfData(input)
  const pageW = doc.internal.pageSize.getWidth()

  doc.setFillColor(11, 17, 32)
  doc.rect(0, 0, pageW, 28, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont("helvetica", "bold")
  doc.text("AI Exam Proctoring System", 14, 12)
  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.text("Session Incident Report", 14, 20)
  doc.text(`Generated: ${sessionEnd.toLocaleString()}`, pageW - 14, 20, { align: "right" })

  const statusColor: [number, number, number] =
    input.overallStatus === "cheating"
      ? [220, 38, 38]
      : input.overallStatus === "suspicious"
        ? [202, 138, 4]
        : [22, 163, 74]
  doc.setFillColor(...statusColor)
  doc.roundedRect(14, 32, 50, 9, 2, 2, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.setFont("helvetica", "bold")
  doc.text(input.overallStatus.toUpperCase(), 39, 38.5, { align: "center" })

  doc.setTextColor(30, 30, 30)
  doc.setFontSize(11)
  doc.setFont("helvetica", "bold")
  doc.text("Session Summary", 14, 52)

  autoTable(doc, {
    startY: 56,
    head: [["Field", "Value"]],
    body: summaryBody,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [11, 17, 32], textColor: 255, fontStyle: "bold" },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 55 }, 1: { cellWidth: "auto" } },
    theme: "grid",
    margin: { left: 14, right: 14 },
  })

  const afterSummary = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
  doc.setFontSize(11)
  doc.setFont("helvetica", "bold")
  doc.text("Incident Alert Log", 14, afterSummary)

  autoTable(doc, {
    startY: afterSummary + 4,
    head: [["#", "Time", "Severity", "Type", "Message"]],
    body: tableRows,
    styles: { fontSize: 8, cellPadding: 2.5, overflow: "linebreak" },
    headStyles: { fillColor: [11, 17, 32], textColor: 255, fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 8 },
      1: { cellWidth: 22 },
      2: { cellWidth: 20 },
      3: { cellWidth: 28 },
      4: { cellWidth: "auto" },
    },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 2) {
        const val = String(data.cell.raw)
        if (val === "CRITICAL") data.cell.styles.textColor = [220, 38, 38]
        else if (val === "HIGH") data.cell.styles.textColor = [202, 138, 4]
      }
    },
    theme: "striped",
    margin: { left: 14, right: 14 },
  })

  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(7)
    doc.setTextColor(150)
    doc.text(`AI Exam Proctoring System | Page ${i} of ${pageCount}`, pageW / 2, 290, {
      align: "center",
    })
  }

  doc.save(`exam-report-${input.studentName.replace(/\s+/g, "-") || "session"}-${Date.now()}.pdf`)
}

export function captureVideoFrame(
  video: HTMLVideoElement,
  confirmedDetections: DetectedItem[],
  overallStatus: "normal" | "suspicious" | "cheating",
  onBlob?: (blob: Blob, width: number, height: number) => void,
) {
  const c = document.createElement("canvas")
  c.width = video.videoWidth || 640
  c.height = video.videoHeight || 480
  const ctx = c.getContext("2d")
  if (!ctx) return

  ctx.drawImage(video, 0, 0)

  for (const det of confirmedDetections) {
    const [x, y, w, h] = det.bbox
    ctx.strokeStyle = "#FF0000"
    ctx.lineWidth = 4
    ctx.strokeRect(x, y, w, h)
    ctx.fillStyle = "#FF0000"
    ctx.font = "bold 18px Arial"
    ctx.fillRect(x, y - 30, ctx.measureText(det.label).width + 16, 30)
    ctx.fillStyle = "#FFFFFF"
    ctx.fillText(det.label, x + 8, y - 8)
  }

  ctx.fillStyle = "rgba(0,0,0,0.7)"
  ctx.fillRect(0, 0, c.width, 50)
  ctx.fillStyle = "#FFFFFF"
  ctx.font = "bold 20px Arial"
  ctx.fillText(
    `Captured: ${new Date().toLocaleString()} | Status: ${overallStatus.toUpperCase()}`,
    16,
    34,
  )

  c.toBlob((blob) => {
    if (!blob) return
    onBlob?.(blob, c.width, c.height)
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `exam-capture-${Date.now()}.png`
    a.click()
    URL.revokeObjectURL(url)
  })
}
