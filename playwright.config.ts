import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 120000,
  use: { baseURL: "http://127.0.0.1:3100", viewport: { width: 1500, height: 960 }, colorScheme: "light", channel: process.env.PLAYWRIGHT_CHANNEL, launchOptions: {args: ["--enable-unsafe-swiftshader"]} },
  webServer: {command: "npm run start -- --port 3100", url: "http://127.0.0.1:3100", timeout: 60000},
});
