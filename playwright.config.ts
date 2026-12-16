import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 60000,
  expect: { timeout: 12000 },
  use: {
    viewport: { width: 900, height: 620 },
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH,
      args: ["--disable-background-networking", "--enable-unsafe-swiftshader"],
    },
    baseURL: "http://127.0.0.1:5173/adventure-3d/",
  },
  webServer: [
    {
      command: "pnpm run dev:api",
      url: "http://127.0.0.1:8081/api.php",
      reuseExistingServer: false,
    },
    {
      command: "pnpm dev",
      url: "http://127.0.0.1:5173/adventure-3d/",
      reuseExistingServer: false,
    },
  ],
});
