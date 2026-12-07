import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
    css: [fileURLToPath(new URL('./app/assets/scss/prose.scss', import.meta.url))],
    extends: ['~~/layers/000.layer.base']
})
