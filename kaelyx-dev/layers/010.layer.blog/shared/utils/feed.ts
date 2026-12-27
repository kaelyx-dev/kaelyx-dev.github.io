/**
 * RSS feed details shared by the app (head link, useBlog) and the server (server/routes/feed.xml.ts).
 * nuxt.config.ts cannot import this, so its routeRules and prerender list repeat the path.
 */

/** Path of the RSS feed. Fixed by the route file name server/routes/feed.xml.ts. */
export const BLOG_RSS_FEED_PATH = '/feed.xml'

export interface BlogFeedDetails {
    title: string
    description: string
}

/**
 * Resolves the feed title and description from config, falling back to '<site.name> Blog'.
 * Takes a getter so it works with both useKv() in the app and useServerKv() on the server.
 * @param get Reads a raw config value by key, e.g. key => useKv().get(key).
 */
export const resolveBlogFeedDetails = (get: (key: string) => unknown): BlogFeedDetails => {
    const text = (key: string) => String(get(key) ?? '').trim()
    const fallback = `${text('site.name') || 'Kaelyx'} Blog`
    return {
        title: text('blog.feed.title') || fallback,
        description: text('blog.feed.description') || fallback,
    }
}
