import { fileURLToPath } from 'node:url'

/**
 * Base layer: shared primitives that the main site and every other layer can build on.
 *
 * Holds the base components (BaseAction, BaseText), the SCSS tools, the cascade layer order, the reset
 * and element defaults, and generic shared types. As the first layer in ~~/layers it has the lowest
 * priority, so any other layer or the root app can override a file here by adding one with the same name.
 *
 * Layers that use it should say so with `extends: ['~~/layers/000.layer.base']`.
 */
export default defineNuxtConfig({
    css: [fileURLToPath(new URL('./app/assets/scss/base.scss', import.meta.url))],
    alias: {
        // SCSS tools and globals, e.g. @use '@styles/tools' as *;
        '@styles': fileURLToPath(new URL('./app/assets/scss', import.meta.url)),
    },
})
