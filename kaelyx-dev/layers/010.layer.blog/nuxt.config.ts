import { fileURLToPath } from 'node:url'

/**
 * Blog layer: blog pages, feed and entry components.
 *
 * Named `blog`, so its shared types import as `#layers/blog/shared/types/*`.
 */
export default defineNuxtConfig({
    $meta: { name: 'blog' },
    css: [fileURLToPath(new URL('./app/assets/scss/blog.scss', import.meta.url))],
    routeRules: {
        '/feed': { redirect: { to: '/feed.xml', statusCode: 301 } }
    },
    nitro: {
        prerender: {
            routes: ['/feed.xml', '/feed']
        }
    }
})
