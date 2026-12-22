import { readFileSync } from 'fs'
import { resolve } from 'path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

const packageJson = JSON.parse(readFileSync(resolve('package.json'), 'utf-8')) as {
  version: string
}
const changelogRaw = readFileSync(resolve('CHANGELOG.md'), 'utf-8')

export default defineConfig({
  main: {
    resolve: {
      alias: {
        '@shared': resolve('src/shared')
      }
    },
    build: {
      externalizeDeps: {
        // Bundle pure-ESM electron-store into the CommonJS main bundle
        exclude: ['electron-store']
      }
    }
  },
  preload: {
    resolve: {
      alias: {
        '@shared': resolve('src/shared')
      }
    }
  },
  renderer: {
    define: {
      __APP_VERSION__: JSON.stringify(packageJson.version),
      __CHANGELOG_RAW__: JSON.stringify(changelogRaw)
    },
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src'),
        '@shared': resolve('src/shared'),
        paper: resolve('node_modules/paper/dist/paper-core.js')
      }
    },
    build: {
      minify: 'esbuild',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/zrender/')) {
              return 'vendor-zrender'
            }
            if (id.includes('node_modules/echarts/')) {
              return 'vendor-echarts'
            }
            if (id.includes('node_modules/paper/')) {
              return 'vendor-paper'
            }
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router') ||
              id.includes('node_modules/@remix-run/router/')
            ) {
              return 'vendor-react'
            }
            if (
              id.includes('node_modules/@reduxjs/toolkit/') ||
              id.includes('node_modules/react-redux/') ||
              id.includes('node_modules/immer/')
            ) {
              return 'vendor-redux'
            }
            return undefined
          }
        }
      }
    },
    plugins: [
      react(),
      {
        name: 'dev-csp-hmr',
        apply: 'serve',
        transformIndexHtml(html) {
          return html
            .replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")
            .replace("connect-src 'self'", "connect-src 'self' ws://localhost:* http://localhost:*")
        }
      }
    ]
  }
})
