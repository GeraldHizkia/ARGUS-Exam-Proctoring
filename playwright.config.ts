import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  timeout: 120000,
  use: {
    baseURL: "http://localhost:3098",
    channel: "chrome",
    headless: true,
    launchOptions: {
      args: [
        "--use-fake-device-for-media-stream",
        "--use-fake-ui-for-media-stream",
      ],
    },
  },
  webServer: {
    command: "npx next start -p 3098",
    port: 3098,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
})
