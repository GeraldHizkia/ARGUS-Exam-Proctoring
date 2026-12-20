import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test.describe("Argus History & Report Pages", () => {
  test("records session, recovers interrupted session after reload, updates verdict/note, exports, and clears", async ({
    page,
  }) => {
    const nonSameOrigin: string[] = []
    let active = false
    page.on("request", (req) => {
      if (!active) return
      const url = req.url()
      if (!url.startsWith("http://localhost:3098") && !url.startsWith("blob:") && !url.startsWith("data:")) {
        nonSameOrigin.push(url)
      }
    })

    // 1. Start session on /monitor
    await page.goto("/monitor", { waitUntil: "domcontentloaded" })
    await expect(page.getByTestId("f-01-models-status")).toContainText("All models loaded", {
      timeout: 45000,
    })

    await page.getByTestId("f-15-start-stop-btn").click()
    await page.getByTestId("f-25-student-input").fill("HGG")
    await page.getByTestId("f-25-invigilator-input").fill("SJAHD")
    active = true
    await page.getByTestId("f-25-submit-btn").click()

    await expect(page.getByTestId("f-08-live-badge")).toContainText("LIVE MONITORING")
    await page.waitForTimeout(1200)

    // Capture a frame to test downscaled capture storage
    const capPromise = page.waitForEvent("download")
    await page.getByTestId("f-09-capture-btn").click()
    await capPromise

    // 2. Reload mid-session to simulate interruption
    await page.reload({ waitUntil: "domcontentloaded" })
    active = false
    expect(nonSameOrigin).toEqual([])

    // 3. Seed an incident into the interrupted session and verify /history + /history/[id]
    await page.goto("/history", { waitUntil: "domcontentloaded" })
    await expect(page.getByRole("heading", { name: "Sessions" })).toBeVisible()
    await expect(page.getByTestId("history-session-row").first()).toBeVisible({ timeout: 10000 })
    await expect(page.getByTestId("history-session-row").first()).toContainText("Interrupted")

    const axeHistory = await new AxeBuilder({ page }).analyze()
    expect(axeHistory.violations).toEqual([])

    // Seed an incident on the latest session via IndexedDB so we can verify verdict/note/timeline
    await page.evaluate(async () => {
      const req = indexedDB.open("argus", 1)
      await new Promise<void>((resolve, reject) => {
        req.onsuccess = () => {
          const db = req.result
          const tx = db.transaction(["sessions", "incidents"], "readwrite")
          const getReq = tx.objectStore("sessions").getAll()
          getReq.onsuccess = () => {
            const sessions = getReq.result as Array<{
              id: string
              startedAt: number
              counts: { info: number; suspicious: number; critical: number }
            }>
            const latest = sessions.sort((a, b) => b.startedAt - a.startedAt)[0]
            if (latest) {
              latest.counts = { info: 0, suspicious: 0, critical: 1 }
              tx.objectStore("sessions").put(latest)
              tx.objectStore("incidents").put({
                id: "seeded-inc-1",
                sessionId: latest.id,
                at: latest.startedAt + 1000,
                severity: "critical",
                message: "PROHIBITED: MOBILE PHONE detected (84% confidence)",
                verdict: "needs-review",
                type: "object",
                rawSeverity: "critical",
              })
            }
          }
          tx.oncomplete = () => resolve()
          tx.onerror = () => reject(tx.error)
        }
        req.onerror = () => reject(req.error)
      })
    })

    // 4. Open report
    await page.getByTestId("history-session-row").first().click()
    await expect(page.getByRole("heading", { name: "Session timeline" })).toBeVisible({
      timeout: 10000,
    })
    await expect(page.getByText("PROHIBITED: MOBILE PHONE detected (84% confidence)")).toBeVisible()

    const axeReport = await new AxeBuilder({ page }).analyze()
    expect(axeReport.violations).toEqual([])

    // Update verdict & note, reload and confirm persistence
    await page.getByRole("button", { name: "Confirmed" }).click()
    await page.getByLabel("Reviewer note").fill("Phone visible on desk.")
    await page.waitForTimeout(300)
    await page.reload({ waitUntil: "domcontentloaded" })
    await expect(page.getByRole("button", { name: "Confirmed" })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await expect(page.getByLabel("Reviewer note")).toHaveValue("Phone visible on desk.")

    // Re-export Excel & PDF from report
    const xl = page.waitForEvent("download")
    await page.getByRole("button", { name: "Export Excel" }).click()
    await xl

    const pdf = page.waitForEvent("download")
    await page.getByRole("button", { name: "Download PDF" }).click()
    await pdf

    // 5. Back to /history and clear all history
    await page.getByRole("link", { name: "Back to sessions" }).click()
    await page.getByRole("button", { name: "Clear all history" }).click()
    await page.getByRole("button", { name: "Delete all history" }).click()
    await expect(page.getByText("No sessions yet. Start one and its report appears here.")).toBeVisible()
  })
})
