import type { CollectionQueryBuilder, Collections } from '@nuxt/content'
import type { Ref } from 'vue'
import type { LocationQuery, LocationQueryRaw, LocationQueryValue, RouteLocationRaw } from 'vue-router'
import type { FormatDurationOptions } from '#layers/base/shared/types/duration.types'
import type { FormOption } from '#layers/form/shared/types/form.types'
import type {
    BlogPostAccessors,
    BlogPostDateValue,
    BlogPostLookupOptions,
    BlogSearchAndFilterQueryObject,
    BlogSearchAndFilterState,
    SortDirection,
    SortField,
    SortOrder,
} from '#layers/blog/shared/types/blog.types'
import { countWords } from '#layers/blog/shared/utils/wordCount'

/** Name of the blog index route, as set by definePageMeta in pages/blog/index.vue. */
const BLOG_ROUTE_NAME = 'Blog'

const SEARCH_QUERY_KEY = {
    TITLE: 'q',
    CATEGORY: 'c',
    TAGS: 't',
    SORT: 's'
} as const

/** Sort order used when none is chosen. It is left out of the URL. */
const DEFAULT_SORT_ORDER: SortOrder = 'date-desc'

/** The sort orders, in the order they are offered. */
const SORT_OPTIONS: FormOption[] = [
    { label: 'Newest first', value: 'date-desc' },
    { label: 'Oldest first', value: 'date-asc' },
    { label: 'Title A to Z', value: 'title-asc' },
    { label: 'Title Z to A', value: 'title-desc' },
]

const DEFAULT_WORDS_PER_MINUTE = 200
const MINIMUM_READ_TIME = 1

/** Fields loaded for each post in a list. */
const POST_LIST_FIELDS = ['title', 'path', 'description', 'date', 'tags', 'category', 'wordCount'] as const

type BlogQuery = CollectionQueryBuilder<Collections['blog']>

const SEARCH_DEBOUNCE_MS = 300
const PENDING_ATTRIBUTE = 'data-blog-filter-pending'
const PENDING_FALLBACK_MS = 3000

interface SearchAndFilterSyncOptions {
    categoryOptions: Ref<FormOption[]>
    tagOptions: Ref<FormOption[]>
}


export const useBlog = () => {

    /** Drafts are shown in development only, unless includeDrafts is set. */
    const showDrafts = (options?: BlogPostLookupOptions): boolean => options?.includeDrafts ?? import.meta.dev

    /** Loads list posts, without their bodies. The key must be unique to what refine does. */
    const fetchPosts = (
        key: string,
        options?: BlogPostLookupOptions,
        refine: (query: BlogQuery) => BlogQuery = query => query,
    ) => {
        const drafts = showDrafts(options)
        const count = options?.count
        return useAsyncData(`blog:posts:${key}:${drafts ? 'all' : 'published'}:${count ?? '*'}`, async () => {
            // The query builder reads a limit of 0 as no limit
            if (count !== undefined && count <= 0) return []
            const query = refine(queryCollection('blog'))
            if (!drafts) query.where('draft', '=', false)
            if (count !== undefined) query.limit(count)
            return query.select(...POST_LIST_FIELDS).all()
        })
    }

    /** Gets the posts for a list. */
    const getPosts = (options?: BlogPostLookupOptions) => fetchPosts('list', options)

    /** Gets posts with `promoted: true` in their front matter, newest first. */
    const getPromotedPosts = (options?: BlogPostLookupOptions) =>
        fetchPosts('promoted', options, query => query.where('promoted', '=', true).order('date', 'DESC'))

    /** Gets posts with `pinned: true` in their front matter, newest first. */
    const getPinnedPosts = (options?: BlogPostLookupOptions) =>
        fetchPosts('pinned', options, query => query.where('pinned', '=', true).order('date', 'DESC'))

    /** Gets posts, newest first. */
    const getRecentPosts = (options?: BlogPostLookupOptions) =>
        fetchPosts('recent', options, query => query.order('date', 'DESC'))

    const tagListToString = (tags: readonly string[]) => {
        return tags.join(',')
    }

    const tagStringToList = (tagString: string) => {
        return tagString.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
    }

    const queryValueToString = (value: LocationQueryValue | LocationQueryValue[] | undefined) => {
        if (Array.isArray(value)) return value.filter(item => item !== null).join(',')
        return value ?? ''
    }

    /** True when the value is one of the known sort orders. */
    const isSortOrder = (value: string): value is SortOrder => {
        return SORT_OPTIONS.some(option => option.value === value)
    }

    const getBlogRoot = (): RouteLocationRaw => ({ name: BLOG_ROUTE_NAME })


    const createSearchAndFilterState = (): BlogSearchAndFilterState => ({
        title: '',
        category: '',
        tags: [],
        sort: DEFAULT_SORT_ORDER,
    })

    const toSearchAndFilterQuery = ({ title, category, tags, sort }: BlogSearchAndFilterQueryObject): LocationQueryRaw => ({
        ...(title && { [SEARCH_QUERY_KEY.TITLE]: title }),
        ...(category && { [SEARCH_QUERY_KEY.CATEGORY]: category }),
        ...(tags?.length && { [SEARCH_QUERY_KEY.TAGS]: tagListToString(tags) }),
        ...(sort && sort !== DEFAULT_SORT_ORDER && { [SEARCH_QUERY_KEY.SORT]: sort }),
    })

    const generateSearchAndFilterQuery = (state: BlogSearchAndFilterQueryObject): RouteLocationRaw => ({
        name: BLOG_ROUTE_NAME,
        query: toSearchAndFilterQuery(state),
    })

    const parseSearchAndFilterQuery = (query: LocationQuery): BlogSearchAndFilterState => {
        const sort = queryValueToString(query[SEARCH_QUERY_KEY.SORT])
        return {
            title: queryValueToString(query[SEARCH_QUERY_KEY.TITLE]),
            category: queryValueToString(query[SEARCH_QUERY_KEY.CATEGORY]),
            tags: tagStringToList(queryValueToString(query[SEARCH_QUERY_KEY.TAGS])),
            sort: isSortOrder(sort) ? sort : DEFAULT_SORT_ORDER,
        }
    }

    const toFilterOptions = (values: Iterable<string>): FormOption[] => {
        return [...new Set(values)]
            .sort((a, b) => a.localeCompare(b))
            .map(value => ({ label: value, value }))
    }

    const getCategoryOptions = <T>(items: readonly T[], getCategory?: BlogPostAccessors<T>['getCategory']): FormOption[] => {
        if (!getCategory) {
            return []
        }
        const found = toFilterOptions(items.flatMap(item => getCategory(item) ?? []))
        return found.length ? [{ label: 'All categories', value: '' }, ...found] : []
    }

    const getTagOptions = <T>(items: readonly T[], getTags?: BlogPostAccessors<T>['getTags']): FormOption[] => {
        return getTags ? toFilterOptions(items.flatMap(item => getTags(item) ?? [])) : []
    }

    const toTime = (value: BlogPostDateValue): number | undefined => {
        if (value === undefined) {
            return undefined
        }
        const time = new Date(value).getTime()
        return Number.isNaN(time) ? undefined : time
    }

    const sortPosts = <T>(
        items: readonly T[],
        order: SortOrder,
        getTitle: NonNullable<BlogPostAccessors<T>['getTitle']>,
        getDate: NonNullable<BlogPostAccessors<T>['getDate']>,
    ): T[] => {
        const [field, dir] = order.split('-') as [SortField, SortDirection]
        const direction = dir === 'asc' ? 1 : -1

        return [...items].sort((a, b) => {
            if (field === 'title') {
                return getTitle(a).localeCompare(getTitle(b), undefined, { sensitivity: 'base' }) * direction
            }
            const timeA = toTime(getDate(a))
            const timeB = toTime(getDate(b))
            if (timeA === undefined || timeB === undefined) {
                return (timeA === undefined ? 1 : 0) - (timeB === undefined ? 1 : 0)
            }
            return (timeA - timeB) * direction
        })
    }

    const filterAndSortPosts = <T>(items: readonly T[], state: BlogSearchAndFilterState, accessors: BlogPostAccessors<T>): T[] => {
        const { searchText, getCategory, getTags, getTitle, getDate } = accessors
        const term = state.title.trim().toLowerCase()

        const matches = items.filter((item) => {
            if (term && !(searchText?.(item) ?? String(item)).toLowerCase().includes(term)) {
                return false
            }
            if (state.category && getCategory?.(item) !== state.category) {
                return false
            }
            if (state.tags.length) {
                const itemTags = getTags?.(item) ?? []
                if (!state.tags.every(tag => itemTags.includes(tag))) {
                    return false
                }
            }
            return true
        })

        return getTitle && getDate ? sortPosts(matches, state.sort, getTitle, getDate) : matches
    }

    const syncSearchAndFilterQuery = (state: Ref<BlogSearchAndFilterState>, { categoryOptions, tagOptions }: SearchAndFilterSyncOptions): void => {
        const route = useRoute()
        const router = useRouter()
        const nuxtApp = useNuxtApp()
        const queryKeys: string[] = Object.values(SEARCH_QUERY_KEY)

        if (import.meta.server) {
            useHead({
                script: [{
                    key: 'blog-filter-pending',
                    tagPosition: 'head',
                    innerHTML: `(function(){var p=new URLSearchParams(location.search);`
                        + `if(${JSON.stringify(queryKeys)}.some(function(k){return p.has(k)})){`
                        + `var d=document.documentElement;d.setAttribute('${PENDING_ATTRIBUTE}','');`
                        + `setTimeout(function(){d.removeAttribute('${PENDING_ATTRIBUTE}')},${PENDING_FALLBACK_MS})}})()`,
                }],
            })
        }

        const applyQuery = (): void => {
            const parsed = parseSearchAndFilterQuery(route.query)
            const knownCategories = new Set(categoryOptions.value.map(option => option.value))
            const knownTags = new Set(tagOptions.value.map(option => option.value))
            state.value = {
                ...parsed,
                category: knownCategories.has(parsed.category) ? parsed.category : '',
                tags: parsed.tags.filter(tag => knownTags.has(tag)),
            }
        }

        const queryKeyOf = (query: LocationQuery): string => {
            return JSON.stringify(queryKeys.map(key => queryValueToString(query[key])))
        }

        let syncedQueryKey: string | undefined

        const writeQuery = (): void => {
            const others = Object.fromEntries(Object.entries(route.query).filter(([key]) => !queryKeys.includes(key)))
            const current = state.value
            const query = toSearchAndFilterQuery({ ...current, title: current.title.trim() })
            syncedQueryKey = queryKeyOf(query as LocationQuery)
            router.replace({ query: { ...others, ...query } })
        }

        let syncEnabled = false
        let searchTimer: ReturnType<typeof setTimeout> | undefined

        const clearSearchTimer = (): void => {
            if (searchTimer) {
                clearTimeout(searchTimer)
                searchTimer = undefined
            }
        }

        watch(() => state.value.title, (title) => {
            if (!syncEnabled) {
                return
            }
            clearSearchTimer()
            if (!title.trim()) {
                writeQuery()
                return
            }
            searchTimer = setTimeout(writeQuery, SEARCH_DEBOUNCE_MS)
        })

        watch(() => [state.value.category, state.value.tags, state.value.sort], () => {
            if (!syncEnabled) {
                return
            }
            clearSearchTimer()
            writeQuery()
        }, { deep: true })

        watch(() => queryKeyOf(route.query), (key) => {
            if (!syncEnabled || key === syncedQueryKey || route.name !== BLOG_ROUTE_NAME) {
                return
            }
            clearSearchTimer()
            syncedQueryKey = key
            applyQuery()
        })

        onBeforeUnmount(clearSearchTimer)

        const init = (): void => {
            syncedQueryKey = queryKeyOf(route.query)
            applyQuery()
            nextTick(() => {
                syncEnabled = true
                document.documentElement.removeAttribute(PENDING_ATTRIBUTE)
            })
        }

        if (import.meta.client && !nuxtApp.isHydrating) {
            init()
        }
        else {
            onMounted(init)
        }
    }
    
    const parseBlogDateString = (dateString: string): Date | undefined => {
        const date = new Date(dateString)
        return Number.isNaN(date.getTime()) ? undefined : date
    }
    
    /**
     * Formats a post date. Without options, returns an ISO 8601 date (YYYY-MM-DD) in UTC, built from
     * Intl parts so it does not depend on the locale's separators or order. UTC matches how
     * date-only strings such as '2026-01-05' are parsed, so the day does not shift by time zone.
     * @param date The date to format. Returns an empty string when undefined.
     * @param options Intl options. When given, the date is formatted for the user's locale instead.
     */
    const formatBlogDate = (date: Date | undefined, options?: Intl.DateTimeFormatOptions): string => {
        if (!date) {
            return ''
        }
        if (options) {
            return new Intl.DateTimeFormat(undefined, options).format(date)
        }
        const parts = new Intl.DateTimeFormat('en', {
            timeZone: 'UTC',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).formatToParts(date)
        const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)?.value ?? ''
        return `${part('year')}-${part('month')}-${part('day')}`
    }

    /** Read time in whole minutes, at least 1. The configured words per minute overrides wpm. */
    const getReadTime = (wordCount: number, wpm: number = DEFAULT_WORDS_PER_MINUTE): number => {
        const wordsPerMinute = +(useKv().get('blog.feature.read-time.wpm') ?? wpm)
        return Math.max(MINIMUM_READ_TIME, Math.ceil(wordCount / wordsPerMinute))
    }

    /** Formats a read time, e.g. '5 minutes' or '1 hour, 1 minute'. See useDuration for the options. */
    const formatReadTime = (minutes: number, options?: FormatDurationOptions): string =>
        useDuration().formatDuration({ minutes }, options)

    return {
        showDrafts,
        getPosts,
        getPromotedPosts,
        getPinnedPosts,
        getRecentPosts,
        getBlogRoot,
        createSearchAndFilterState,
        generateSearchAndFilterQuery,
        parseSearchAndFilterQuery,
        getCategoryOptions,
        getTagOptions,
        sortPosts,
        filterAndSortPosts,
        syncSearchAndFilterQuery,
        parseBlogDateString,
        formatBlogDate,
        countWords,
        getReadTime,
        formatReadTime,
        BLOG_ROUTE_NAME,
        SEARCH_QUERY_KEY,
        DEFAULT_SORT_ORDER,
        SORT_OPTIONS,
    }

}

export default useBlog
