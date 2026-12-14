import type { BlogPostAccessors } from '#layers/blog/shared/types/blog.types'

export interface FilterAndSearchProps<T> extends BlogPostAccessors<T> {
    items: readonly T[]
}
