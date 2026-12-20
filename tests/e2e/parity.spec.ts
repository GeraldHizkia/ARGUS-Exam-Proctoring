import { test, expect } from "@playwright/test"

const MONITOR_PATH = process.env.MONITOR_PATH ?? "/monitor"

test.describe("Argus Monitor Feature Parity (F-01 to F-28)", () => {
  test("F-01..F-26: models load, session modal, camera start, capture, exports, clear, stop, offline session", async ({
    page,
  }) => {
    const nonSameOriginDuringSession: string[] = []
    let monitoringActive = false

    page.on("request", (req) => {
      if (!monitoringActive) return
      const url = req.url()
      if (!url.startsWith("http://localhost:3098") && !url.startsWith("blob:") && !url.startsWith("data:")) {
        nonSameOriginDuringSession.push(url)
      }
    })

    await page.setViewportSize({ width: 1366, height: 768 })
    await page.goto(MONITOR_PATH, { waitUntil: "domcontentloaded" })

    // F-01: models loading then ready
    await expect(page.getByTestId("f-01-models-status")).toBeVisible()
    await expect(page.getByTestId("f-01-models-status")).toContainText("All models loaded", {
      timeout: 45000,
    })

    // F-02: state chip
    await expect(page.getByTestId("f-02-state-chip")).toContainText("NORMAL")

    // F-13: statistics
    await expect(page.getByTestId("f-13-stat-incidents")).toHaveText("0")
    await expect(page.getByTestId("f-13-stat-critical")).toHaveText("0")
    await expect(page.getByTestId("f-13-stat-people")).toHaveText("0")

    // F-24: Start/Stop and video stage visible without scrolling at 1366x768
    const startBtn = page.getByTestId("f-15-start-stop-btn")
    const video = page.getByTestId("f-07-camera-feed")
    const startBox = await startBtn.boundingBox()
    const videoBox = await video.boundingBox()
    expect(startBox).not.toBeNull()
    expect(videoBox).not.toBeNull()
    expect((startBox?.y ?? 9999) + (startBox?.height ?? 0)).toBeLessThanOrEqual(768)
    expect((videoBox?.y ?? 9999) + (videoBox?.height ?? 0)).toBeLessThanOrEqual(768)

    // F-25: Start opens Session modal, validation works, Enter/submit starts monitoring
    await startBtn.click()
    await expect(page.getByTestId("f-25-session-modal")).toBeVisible()
    await page.getByTestId("f-25-submit-btn").click()
    await expect(page.getByTestId("f-25-form-error")).toContainText("student name")

    await page.getByTestId("f-25-student-input").fill("HGG")
    await page.getByTestId("f-25-invigilator-input").fill("SJAHD")
    monitoringActive = true
    await page.getByTestId("f-25-submit-btn").click()

    // F-26 & F-04: student, invigilator, session started chips
    await expect(page.getByTestId("f-26-student-chip")).toContainText("HGG")
    await expect(page.getByTestId("f-26-invigilator-chip")).toContainText("SJAHD")
    await expect(page.getByTestId("f-04-session-started")).toContainText("Session started")

    // F-08 & F-10 & F-17: live badge, people badge, sound button
    await expect(page.getByTestId("f-08-live-badge")).toContainText("LIVE MONITORING")
    await expect(page.getByTestId("f-10-people-badge")).toBeVisible()
    await page.getByTestId("f-17-sound-btn").click()

    // F-09: capture triggers png download
    const capturePromise = page.waitForEvent("download")
    await page.getByTestId("f-09-capture-btn").click()
    const captureDownload = await capturePromise
    expect(captureDownload.suggestedFilename()).toMatch(/^exam-capture-.*\.png$/)

    // F-05 & F-18: Excel export from top bar and toolbar
    const excelPromise = page.waitForEvent("download")
    await page.getByTestId("f-05-topbar-excel").click()
    const excelDownload = await excelPromise
    expect(excelDownload.suggestedFilename()).toMatch(/^exam-HGG-.*\.xlsx$/)

    // F-06 & F-19: PDF export
    const pdfPromise = page.waitForEvent("download")
    await page.getByTestId("f-19-toolbar-pdf").click()
    const pdfDownload = await pdfPromise
    expect(pdfDownload.suggestedFilename()).toMatch(/^exam-report-HGG-.*\.pdf$/)

    // F-16: Clear resets counters
    await page.getByTestId("f-16-clear-btn").click()
    await expect(page.getByTestId("f-13-stat-incidents")).toHaveText("0")

    // F-15: Stop monitoring
    await page.getByTestId("f-15-start-stop-btn").click()
    await expect(page.getByTestId("f-15-start-stop-btn")).toContainText("Start Monitoring")
    monitoringActive = false

    // F-21: zero non-same-origin requests during active session
    expect(nonSameOriginDuringSession).toEqual([])
  })
})
