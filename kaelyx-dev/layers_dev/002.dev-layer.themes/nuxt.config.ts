import { fileURLToPath } from 'node:url'
import { defineNuxtConfig } from 'nuxt/config'

/** Dev-only theme switcher and token preview for the themes module. */
export default defineNuxtConfig({
  $meta: { name: 'dev-themes' },
  css: [fileURLToPath(new URL('./app/assets/scss/dev-themes.scss', import.meta.url))],
})
