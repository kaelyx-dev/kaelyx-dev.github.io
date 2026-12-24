import type { BlogPostListItem } from '#layers/blog/shared/types/blog.types'

export interface ListProps {
    /** Posts to show, in order, e.g. from useBlog().getRecentPosts(). */
    posts: readonly BlogPostListItem[]
    /** Most posts on one line, passed to BaseRow. Defaults to 2. */
    columns?: number
}
