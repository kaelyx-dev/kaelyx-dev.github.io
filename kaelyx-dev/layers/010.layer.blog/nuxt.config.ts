import { fileURLToPath } from 'node:url'
import { countBodyWords } from './shared/utils/wordCount'

/**
 * Blog layer: blog pages, feed and entry components.
 *
 * Named `blog`, so its shared types import as `#layers/blog/shared/types/*`.
 */
export default defineNuxtConfig({
    $meta: { name: 'blog' },
    css: [fileURLToPath(new URL('./app/assets/scss/blog.scss', import.meta.url))],
    hooks: {
        /** Stores each post's word count, so lists can show a read time without loading the body. */
        'content:file:afterParse': ({ content, collection }) => {
            if (collection.name !== 'blog') return
            content.wordCount = countBodyWords((content.body as { value?: Parameters<typeof countBodyWords>[0] })?.value)
        }
    },
    routeRules: {
        '/feed': { redirect: { to: '/feed.xml', statusCode: 301 } }
    },
    // Served by server/routes/__sitemap__/blog.ts
    sitemap: {
        sources: ['/__sitemap__/blog']
    },
    nitro: {
        prerender: {
            routes: ['/feed.xml', '/feed']
        }
    }
})
