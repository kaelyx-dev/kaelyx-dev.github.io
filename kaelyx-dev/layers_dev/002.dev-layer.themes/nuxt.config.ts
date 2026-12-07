import { fileURLToPath } from 'node:url'
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  css: [fileURLToPath(new URL('./app/assets/scss/dev-themes.scss', import.meta.url))],
})
