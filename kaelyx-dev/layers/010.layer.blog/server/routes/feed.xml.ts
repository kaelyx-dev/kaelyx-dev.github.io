import { Feed } from 'feed'
import { queryCollection } from '@nuxt/content/server'
import { formatCopyrightText } from '#layers/content/shared/utils/copyright'
import { toPagePath } from '#layers/base/shared/utils/path'
import { BLOG_RSS_FEED_PATH, resolveBlogFeedDetails } from '#layers/blog/shared/utils/feed'

/**
 * RSS 2.0 feed of all published blog posts, newest first.
 * Prerendered at build time (see the blog layer's nuxt.config.ts). Details come from config/site.conf and
 * the blog layer's config/blog.conf.
 */
export default defineEventHandler(async (event) => {
    const kv = useServerKv()
    const siteUrl = kv.get('site.url', '')!.replace(/\/+$/, '')
    const { title, description } = resolveBlogFeedDetails(key => kv.get(key))
    const language = kv.get('site.language', 'en-GB')!
    // Same line as the site footer, and left out of the feed when the footer hides it
    const copyright = kv.getBool('site.copyright.visible', true)
        ? formatCopyrightText({ year: kv.get('site.copyright.year'), name: kv.get('site.copyright.name') })
        : undefined

    if (!siteUrl) {
        throw createError({ statusCode: 500, statusMessage: 'site.url must be set in config to build the RSS feed' })
    }

    const posts = await queryCollection(event, 'blog')
        .select('title', 'description', 'path', 'date', 'category', 'tags')
        .where('draft', '=', false)
        .order('date', 'DESC')
        .all()

    const feed = new Feed({
        id: `${siteUrl}/`,
        title,
        description,
        link: `${siteUrl}/`,
        language,
        copyright,
        feedLinks: { rss: `${siteUrl}${BLOG_RSS_FEED_PATH}` },
    })

    for (const post of posts) {
        const url = `${siteUrl}${post.path}`
        feed.addItem({
            // No trailing slash, as changing an ID makes feed readers show the post again
            id: url,
            title: post.title,
            link: toPagePath(url),
            description: post.description,
            date: new Date(post.date),
            category: [
                ...(post.category ? [{ name: post.category }] : []),
                ...(post.tags ?? []).map(name => ({ name })),
            ],
        })
    }

    setResponseHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
    return feed.rss2()
})
