import { defineConfig, devices } from '@playwright/test'

const chromeLaunch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {}

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: process.env.BASE_URL ?? 'http://localhost:4173' },
  projects: [
    { name: 'android-chrome', use: { ...devices['Pixel 7'], launchOptions: chromeLaunch } },
    { name: 'iphone-safari', use: { ...devices['iPhone 14'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 390, height: 844 } } },
  ],
  // Con BASE_URL se prueba un sitio publicado (p. ej. el de pruebas en Netlify) en vez del build local.
  webServer: process.env.BASE_URL
    ? undefined
    : { command: 'npx vite preview --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI },
})
