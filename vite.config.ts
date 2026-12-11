/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify('0.1.0') },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
})
