import { queryCollection } from '@nuxt/content/server'
import { defineSitemapEventHandler } from '#imports'

/**
 * Sitemap entries for all published blog posts, dated by their publish date.
 * Registered as a sitemap source in the blog layer's nuxt.config.ts.
 */
export default defineSitemapEventHandler(async (event) => {
    const posts = await queryCollection(event, 'blog')
        .select('path', 'date')
        .where('draft', '=', false)
        .all()

    return posts.map(({ path, date }) => ({ loc: path, lastmod: date }))
})
