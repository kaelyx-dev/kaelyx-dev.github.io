import type { LocationQuery, LocationQueryValue, RouteLocationRaw } from 'vue-router'

/** Name of the blog index route, as set by definePageMeta in pages/blog/index.vue. */
const BLOG_ROUTE_NAME = 'Blog'

/** Query string keys used by the blog search and filter. */
const SEARCH_QUERY_KEY = {
    TITLE: 'q',
    CATEGORY: 'c',
    TAGS: 't'
} as const

/**
 * Helpers for building and reading blog search and filter routes.
 */
export const useBlog = () => {

    const tagListToString = (tags: string[]) => {
        return tags.join(',')
    }

    const tagStringToList = (tagString: string) => {
        return tagString.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
    }

    const queryValueToString = (value: LocationQueryValue | LocationQueryValue[] | undefined) => {
        if (Array.isArray(value)) return value.filter(item => item !== null).join(',')
        return value ?? ''
    }

    const getBlogRoot = (): RouteLocationRaw => ({ name: BLOG_ROUTE_NAME })

    const generateSearchAndFilterQuery = ({ title, category, tags }: BlogSearchAndFilterQueryObject): RouteLocationRaw => ({
        name: BLOG_ROUTE_NAME,
        query: {
            ...(title && { [SEARCH_QUERY_KEY.TITLE]: title }),
            ...(category && { [SEARCH_QUERY_KEY.CATEGORY]: category }),
            ...(tags?.length && { [SEARCH_QUERY_KEY.TAGS]: tagListToString(tags) }),
        }
    })


    const parseSearchAndFilterQuery = (query: LocationQuery): Required<BlogSearchAndFilterQueryObject> => ({
        title: queryValueToString(query[SEARCH_QUERY_KEY.TITLE]),
        category: queryValueToString(query[SEARCH_QUERY_KEY.CATEGORY]),
        tags: tagStringToList(queryValueToString(query[SEARCH_QUERY_KEY.TAGS])),
    })

    return {
        getBlogRoot,
        generateSearchAndFilterQuery,
        parseSearchAndFilterQuery,
        BLOG_ROUTE_NAME,
    }

}

export default useBlog
