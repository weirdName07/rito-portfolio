import pages from "./server/pages.js"
import { existsSync } from 'node:fs'
import { env, loadEnvFile } from 'node:process'
import buildAssets from './server/build-assets.js'
import siteMeta from './server/site-meta.js'
import portfolioApi from './server/vite-api.js'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

if (existsSync(".env.local")) loadEnvFile(".env.local")

export default defineConfig({
  define: { "import.meta.env.IS_LIVE": JSON.stringify(env.VERCEL_ENV === "production") },
  server: { fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.private/**", "**/*.mp3", "**/*.enc"] } },
  plugins: [siteMeta, portfolioApi, buildAssets, pages, react(), tailwindcss()],
  resolve: {
    alias: {
      '#components': resolve(dirname(fileURLToPath(import.meta.url)), 'src/components'),
      '#constants': resolve(dirname(fileURLToPath(import.meta.url)), 'src/constants'),
      '#store': resolve(dirname(fileURLToPath(import.meta.url)), 'src/store'),
      '#hoc': resolve(dirname(fileURLToPath(import.meta.url)), 'src/hoc'),
      '#windows': resolve(dirname(fileURLToPath(import.meta.url)), 'src/windows'),
    },
  },
})
