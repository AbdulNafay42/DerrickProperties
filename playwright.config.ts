import { defineConfig, devices } from "@playwright/test";

// Browser-agnostic suites also run on Firefox and WebKit. Suites that need a rendered WebGL canvas
// (home/phase4/responsive screenshots) stay on Chromium: other headless engines render WebGL in software,
// which the app deliberately treats as the CSS-fallback case.
const crossBrowser = ["foundation.spec.ts", "phase5.spec.ts", "keyboard.spec.ts"];

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3100",
    // headless Chromium renders WebGL in software, which the app (rightly) treats as a low-performance fallback case; force 3D for tests.
    storageState: { cookies: [], origins: [{ origin: "http://localhost:3100", localStorage: [{ name: "derrick:force3d", value: "1" }] }] },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testMatch: crossBrowser },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testMatch: crossBrowser },
  ],
  webServer: {
    command: "npx next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
