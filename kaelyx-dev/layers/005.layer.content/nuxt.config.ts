import { fileURLToPath } from 'node:url'

/**
 * Content layer: prose styling and content collection helpers, built on the base layer.
 *
 * Named `content`, so its shared types import as `#layers/content/shared/types/*`.
 */
export default defineNuxtConfig({
    $meta: { name: 'content' },
    css: [fileURLToPath(new URL('./app/assets/scss/prose.scss', import.meta.url))],
    extends: ['~~/layers/000.layer.base']
})
