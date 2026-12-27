import { BLOG_RSS_FEED_PATH, resolveBlogFeedDetails } from '#layers/blog/shared/utils/feed'

/** Advertises the blog's RSS feed on every page, so browsers and feed readers can find it. */
export default defineNuxtPlugin(() => {
    const kv = useKv()
    // A getter, so a config change in dev updates the title without a reload
    useHead(() => ({
        link: [{
            rel: 'alternate',
            type: 'application/rss+xml',
            title: resolveBlogFeedDetails(key => kv.get(key)).title,
            href: BLOG_RSS_FEED_PATH,
        }],
    }))
})
