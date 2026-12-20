import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test.describe("Phase 7 Accessibility, Keyboard, and Resilience", () => {
  test("keyboard-only walkthrough on /, /monitor, /history, and camera-denied flow (F-22)", async ({
    browser,
  }) => {
    // 1. Landing keyboard walkthrough + axe
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } })
    const page = await context.newPage()
    await page.goto("/", { waitUntil: "networkidle" })

    const axeLanding = await new AxeBuilder({ page }).analyze()
    expect(axeLanding.violations).toEqual([])

    // Tab through nav links and verify focus is visible
    await page.keyboard.press("Tab")
    const firstFocusedTag = await page.evaluate(() => document.activeElement?.tagName)
    expect(["A", "BUTTON"]).toContain(firstFocusedTag)

    // Keyboard operate "What it sees" and FAQ accordion
    await page.getByRole("button", { name: /Head movement/i }).focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("button", { name: /Head movement/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    )

    const faqBtn = page.getByRole("button", { name: "Does it run offline?" })
    await faqBtn.focus()
    await page.keyboard.press("Enter")
    await expect(faqBtn).toHaveAttribute("aria-expanded", "false")
    await page.keyboard.press("Space")
    await expect(faqBtn).toHaveAttribute("aria-expanded", "true")

    // 2. Monitor keyboard order & Escape closes session modal
    await page.goto("/monitor", { waitUntil: "domcontentloaded" })
    await expect(page.getByTestId("f-01-models-status")).toContainText("All models loaded", {
      timeout: 45000,
    })

    const axeMonitor = await new AxeBuilder({ page }).analyze()
    expect(axeMonitor.violations).toEqual([])

    // Open session dialog and close with Escape
    await page.getByTestId("f-15-start-stop-btn").focus()
    await page.keyboard.press("Enter")
    await expect(page.getByTestId("f-25-session-modal")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByTestId("f-25-session-modal")).toBeHidden()

    // 3. F-22: Camera denied error state shows recovery message + Try again
    await page.evaluate(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        value: {
          getUserMedia: async () => {
            throw new DOMException("Permission denied", "NotAllowedError")
          },
        },
        configurable: true,
      })
    })
    await page.getByTestId("f-15-start-stop-btn").click()
    await page.getByTestId("f-25-student-input").fill("HGG")
    await page.getByTestId("f-25-invigilator-input").fill("SJAHD")
    await page.getByTestId("f-25-submit-btn").click()
    await expect(page.getByTestId("f-22-error-state")).toBeVisible()
    await expect(page.getByTestId("f-22-error-state")).toContainText("Camera access is blocked")
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible()

    // 4. History empty state axe
    await page.goto("/history", { waitUntil: "networkidle" })
    const axeHistory = await new AxeBuilder({ page }).analyze()
    expect(axeHistory.violations).toEqual([])

    await context.close()
  })
})
