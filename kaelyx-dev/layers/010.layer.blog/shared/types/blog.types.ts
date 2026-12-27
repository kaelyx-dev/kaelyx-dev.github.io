import type { Collections } from '@nuxt/content'

export type BlogPost = {
    title: string,
    slug: string,
    description: string,
    date: Date,
    category: string,
    tags: string[]
}

export type SortField = 'date' | 'title'
export type SortDirection = 'asc' | 'desc'
export type SortOrder = `${SortField}-${SortDirection}`
export type BlogPostDateValue = string | Date | undefined

export type BlogSearchAndFilterQueryObject = Partial<Pick<BlogPost, 'title' | 'category' | 'tags'> & { sort: SortOrder }>
export type BlogSearchAndFilterState = Required<BlogSearchAndFilterQueryObject>


/** A post as returned by the useBlog list functions, without its body. */
export type BlogPostListItem = Pick<
    Collections['blog'],
    'title' | 'path' | 'description' | 'date' | 'tags' | 'category' | 'wordCount'
>

export interface BlogPostLookupOptions {
    includeDrafts?: boolean
    /** Most posts to return. All of them when not set. */
    count?: number
}

export interface BlogPostAccessors<T> {
    searchText?: (item: T) => string
    getTags?: (item: T) => readonly string[] | undefined
    getCategory?: (item: T) => string | undefined
    getTitle?: (item: T) => string
    getDate?: (item: T) => BlogPostDateValue
}