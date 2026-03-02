import { defineConfig, devices } from "@playwright/test";

/**
 * Konfigurasi Playwright Test untuk DemoQA Book Store Application.
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: "./tests",

  /* Timeout global: Maksimum waktu untuk satu test case (30 detik) */
  timeout: 30_000,

  /* Timeout untuk setiap assertion expect() */
  expect: {
    timeout: 5_000,
  },

  fullyParallel: true,
  forbidOnly: !!process.env.CI,

  /* Retry 2x di CI, 1x di lokal — menghandle flakiness DemoQA (rate-limit saat parallel) */
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,

  /* Reporter HTML untuk QA manual bisa melihat hasil test secara visual */
  reporter: "html",

  use: {
    baseURL: "https://demoqa.com",

    /* Timeout per-aksi (click, fill, dll.) — mencegah hang di single action */
    actionTimeout: 10_000,

    /* Timeout untuk navigasi halaman */
    navigationTimeout: 15_000,

    /* Trace: Merekam interaksi browser saat retry pertama — berguna untuk debugging */
    trace: "on-first-retry",

    /* Screenshot otomatis saat test gagal — QA manual bisa melihat state saat failure */
    screenshot: "only-on-failure",

    /* Video recording saat test gagal — QA manual bisa nonton rekaman interaksi */
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
