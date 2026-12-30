/**
 * Features layer: finished controls that combine lower-level pieces, such as the share button and the
 * theme switchers.
 *
 * Uses the base and form layers, and the icons, themes and toast modules. None of those may use this
 * layer, so that dependencies only point one way. Code that knows about blogs, projects or tools
 * belongs in those layers instead.
 *
 * Named `features`, so its files import as `#layers/features/*`.
 */
export default defineNuxtConfig({
    $meta: { name: 'features' },
    extends: ['../002.layer.form']
})
