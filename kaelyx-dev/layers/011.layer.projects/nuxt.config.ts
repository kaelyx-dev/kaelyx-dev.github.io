import { fileURLToPath } from 'node:url'

/**
 * Projects layer: project pages and content collection.
 *
 * Named `projects`, so its shared types import as `#layers/projects/shared/types/*`.
 */
export default defineNuxtConfig({
    $meta: { name: 'projects' },
    css: [fileURLToPath(new URL('./app/assets/scss/projects.scss', import.meta.url))],
    // Served by server/routes/__sitemap__/projects.ts
    sitemap: {
        sources: ['/__sitemap__/projects']
    },
})
