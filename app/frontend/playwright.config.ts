import * as path from "path";
import { defineConfig, devices } from "@playwright/test";
import * as dotenv from "dotenv";

dotenv.config({ path: path.resolve(import.meta.dirname, ".env.test") });

const baseURL = "http://127.0.0.1:5173";

export default defineConfig({
  testDir: "./e2e",
  testMatch: /\.(small|medium|large)\.test\.ts$/,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "Google Chrome",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
    {
      name: "Microsoft Edge",
      use: { ...devices["Desktop Edge"], channel: "msedge" },
    },
    {
      name: "Safari",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "Android (Chrome)",
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "iPhone (Safari)",
      use: { ...devices["iPhone 15"] },
    },
  ],
  // webServer: {
  //   command: "bun run dev --host 127.0.0.1 --port 5173 --strictPort",
  //   url: baseURL,
  //   reuseExistingServer: false,
  // },
});
