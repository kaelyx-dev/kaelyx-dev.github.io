import { fileURLToPath } from 'node:url'

/**
 * Form layer: form controls and form handling, built on the base layer.
 *
 * Sits above 000.layer.base and below 005.layer.content in ~~/layers, so it can use the base
 * primitives and the content layer (or any later layer) can override its files by name.
 *
 * Named `form`, so its shared types import as `#layers/form/shared/types/*`.
 */
export default defineNuxtConfig({
    $meta: { name: 'form' },
    css: [fileURLToPath(new URL('./app/assets/scss/form.scss', import.meta.url))],
    extends: ['~~/layers/000.layer.base']
})
