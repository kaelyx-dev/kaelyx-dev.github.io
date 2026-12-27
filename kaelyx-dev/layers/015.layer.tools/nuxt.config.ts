import { fileURLToPath } from 'node:url'

/**
 * Named `tools`, so its shared types import as `#layers/tools/shared/types/*`.
 */
export default defineNuxtConfig({
    $meta: { name: 'tools' },
    css: [fileURLToPath(new URL('./app/assets/scss/tools.scss', import.meta.url))],
})
