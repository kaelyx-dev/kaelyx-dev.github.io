import { fileURLToPath } from 'node:url'

/**
 * Base layer: shared primitives that the main site and every other layer can build on.
 *
 * Holds the base components (BaseAction, BaseText), the SCSS tools, the cascade layer order, the reset
 * and element defaults, and generic shared types. As the first layer in ~~/layers it has the lowest
 * priority, so any other layer or the root app can override a file here by adding one with the same name.
 *
 * Layers that use it should say so with `extends: ['../000.layer.base']`. The path is relative to the
 * layer itself, as `~~` always points at the root project.
 *
 * Named `base`, so its shared types import as `#layers/base/shared/types/*`.
 */
const BASE_CSS = fileURLToPath(new URL('./app/assets/scss/base.scss', import.meta.url))

export default defineNuxtConfig({
    $meta: { name: 'base' },
    css: [BASE_CSS],
    modules: [
        (_options, nuxt) => { // Ensure base.scss is first in the CSS array
            nuxt.hook('modules:done', () => {
                const index = nuxt.options.css.indexOf(BASE_CSS)
                if (index > 0) nuxt.options.css.unshift(...nuxt.options.css.splice(index, 1))
            })
        },
    ],
    alias: {
        // SCSS tools and globals, e.g. @use '@styles/tools' as *;
        '@styles': fileURLToPath(new URL('./app/assets/scss', import.meta.url)),
    },
})
