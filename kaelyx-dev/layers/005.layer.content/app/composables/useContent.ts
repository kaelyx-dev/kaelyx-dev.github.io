import type { Collections } from '@nuxt/content'
import type { ContentCollection, ContentPageCollection } from '#layers/content/shared/types/content.types'
import { formatCopyrightText } from '#layers/content/shared/utils/copyright'

// Collection registered by this layer's content.config.ts for general site content
const SITE_COLLECTION = 'site' satisfies ContentCollection

export type GetPageOptions = { path?: never, category: string, slug: string } | { path: string, category?: never, slug?: never }

const resolvePagePath = (options: GetPageOptions) =>
    (options.path ?? `/${options.category}/${options.slug}`).replace(/(?<=.)\/+$/, '')

export const useContent = () => {
    
    const showCopyrightText = ():boolean => useKv().getBool('site.copyright.visible', true)
    
    return {
        getPage: <C extends ContentPageCollection>(collection: C, options: GetPageOptions) => {
            const path = resolvePagePath(options)
            return useAsyncData(`content:${collection}:${path}`, () => queryCollection(collection).path(path).first())
        },

        getCollection: <C extends ContentCollection, K extends keyof Collections[C] = keyof Collections[C]>(collection: C, fields?: K[]) =>
            useAsyncData(`content:${collection}:${fields?.join(',') ?? '*'}`, () => {
                const query = queryCollection(collection)
                return (fields?.length ? query.select(...fields) : query).all() as Promise<Pick<Collections[C], K>[]>
            }),

        // Gets Content via Slug from the content collection "site"
        getContent: (slug: string) =>
            useAsyncData(`content:${SITE_COLLECTION}:${slug}`, () =>
                queryCollection(SITE_COLLECTION).where('stem', '=', `site/${slug}`).first()
            ),
            
        // Generataes copyright text
        generateCopyrightText: (): ComputedRef<string> | undefined => {
            if(!showCopyrightText()) return
            
            const copyrightText = computed(() => formatCopyrightText({
                year: useKv().get('site.copyright.year'),
                name: useKv().get('site.copyright.name'),
            }));
            
            return copyrightText
        },
        showCopyrightText
    }
}

export default useContent
