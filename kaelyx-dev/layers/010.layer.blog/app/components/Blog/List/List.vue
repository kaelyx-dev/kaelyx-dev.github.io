<template>
    <BaseSection :title="props.title" gap="2xs" flush>
        <BaseRow
            component="ul"
            :class="['blog-list', { 'blog-list--capped': capStyle }]"
            :style="capStyle"
            :columns="props.columns"
            fill
        >
            <li v-for="post in visiblePosts" :key="post.path">
                <BlogEntry
                    :title="post.title"
                    :description="post.description"
                    :category="post.category"
                    :path="post.path"
                    :date="parseBlogDateString(post.date)"
                    :tags="post.tags"
                    :word-count="post.wordCount"
                />
            </li>
        </BaseRow>
    </BaseSection>
</template>
<script lang="ts" setup>
import type { ListProps } from './List.types'

const props = withDefaults(defineProps<ListProps>(), {
    title: 'Blog Posts',
    columns: 2,
    maxWidthDivisor: 1,
})

/** The posts to show, cut to the limit when one is set. */
const visiblePosts = computed(() =>
    props.limit === undefined ? props.posts : props.posts.slice(0, Math.max(0, props.limit)))

/** Custom properties read by `blog-list--capped`. Undefined when the posts on a line are within the cap. */
const capStyle = computed(() => {
    const perLine = Math.min(visiblePosts.value.length, props.columns)
    if (perLine === 0 || perLine >= props.maxWidthDivisor) return undefined
    return {
        '--blog-list-per-line': String(perLine),
        '--blog-list-divisor': String(props.maxWidthDivisor),
    }
})

const { parseBlogDateString } = useBlog()
</script>
