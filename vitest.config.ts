import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

const packageJson = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf-8')) as {
  version: string
}
const changelogRaw = readFileSync(resolve(__dirname, 'CHANGELOG.md'), 'utf-8')

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
    __CHANGELOG_RAW__: JSON.stringify(changelogRaw)
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@renderer': resolve(__dirname, 'src/renderer/src'),
      '@shared': resolve(__dirname, 'src/shared'),
      paper: resolve(__dirname, 'node_modules/paper/dist/paper-core.js')
    }
  },
  test: {
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['tests/e2e/**'],
    setupFiles: ['tests/setup-canvas-stub.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'json-summary'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.d.ts', 'src/shared/contracts.ts', 'src/renderer/src/components/ui/**'],
      thresholds: {
        lines: 75,
        statements: 75,
        functions: 75,
        branches: 60
      }
    }
  }
})
