import { defineConfig } from "@playwright/test";
import { env } from "node:process";

export default defineConfig({
  testDir: "./e2e",
  snapshotPathTemplate: "{testDir}/snapshots/{testFileName}/{arg}{ext}",
  workers: 2,
  retries: env.CI ? 1 : 0,
  use: {
    baseURL: "http://127.0.0.1:4182",
    channel: env.PLAYWRIGHT_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4182 --strictPort",
    url: "http://127.0.0.1:4182",
  },
});
