import type { BlogPostListItem } from '#layers/blog/shared/types/blog.types'

export interface ListProps {
    /** Posts to show, in order, e.g. from useBlog().getRecentPosts(). */
    posts: readonly BlogPostListItem[]
    /** Title shown above the list. Defaults to 'Blog Posts'. Set to an empty string to hide it. */
    title?: string
    /** Most posts on one line, passed to BaseRow. Defaults to 2. */
    columns?: number
    /** Most posts to show, taken from the start of the list. All of them when not set. */
    limit?: number
    /**
     * Caps the width of each post at the row width divided by this: 2 is 50%, 3 is 33%, 4 is 25%.
     * Posts that already share a line equally are not changed, and there is no cap on screens too
     * narrow for two posts side by side. Defaults to 1 (100%, no cap).
     */
    maxWidthDivisor?: number
}
