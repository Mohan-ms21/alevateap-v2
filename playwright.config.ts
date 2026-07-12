import { defineConfig } from "@playwright/test";
import { execSync } from "node:child_process";

function resolveChromium(): string | undefined {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  try {
    return execSync("which chromium").toString().trim() || undefined;
  } catch {
    return undefined;
  }
}

const CHROMIUM_PATH = resolveChromium();

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:5000",
    viewport: { width: 1280, height: 720 },
    launchOptions: CHROMIUM_PATH ? { executablePath: CHROMIUM_PATH } : {},
  },
});
