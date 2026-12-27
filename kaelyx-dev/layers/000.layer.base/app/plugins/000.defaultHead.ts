/**
 * Sets a site-wide default title and title format. The title comes from the
 * route's `title` meta, falling back to its `name`. Pages can override either
 * with their own useHead or useSeoMeta call.
 */
export default defineNuxtPlugin(() => {
    const router = useRouter()

    useHead({
        title: () => {
            const meta = router.currentRoute.value.meta
            return (meta.title ?? meta.name) as string | undefined
        },
        titleTemplate: (title) => (title ? `${title} | Kaelyx` : 'Kaelyx')
    })
})
