import { toPagePath } from '#layers/base/shared/utils/path'

/**
 * Sets site-wide head defaults: language, title, title format, description and canonical URL. The
 * language comes from `site.language` in config. The title comes from the route's `title` meta, falling
 * back to `name`, and the description from its `description` meta.
 * Pages can override these with their own useHead or useSeoMeta call.
 *
 * Nuxt moves a literal `name` in definePageMeta out of the meta, so pages should set `title`.
 */
export default defineNuxtPlugin(() => {
    const router = useRouter()
    const kv = useKv()
    const error = useError()

    const canonicalUrl = () => {
        const siteUrl = kv.get('site.url')?.replace(/\/+$/, '')
        const { path, matched } = router.currentRoute.value
        return siteUrl && matched.length && !error.value ? `${siteUrl}${toPagePath(path)}` : undefined
    }

    useHead({
        htmlAttrs: { lang: () => kv.get('site.language') || 'en-GB' },
        title: () => {
            const meta = router.currentRoute.value.meta
            return (meta.title ?? meta.name) as string | undefined
        },
        titleTemplate: (title) => {
            const siteName = kv.get('site.name')
            if (!title) return siteName ?? null
            return siteName ? `${title} | ${siteName}` : title
        },
    })

    useSeoMeta({
        description: () => router.currentRoute.value.meta.description
    })

    useHead(() => {
        const href = canonicalUrl()
        return { link: href ? [{ rel: 'canonical', href }] : [] }
    })
})
