<template>
    <BaseRow component="ul" class="blog-list" :columns="2" fill>
        <li v-for="post in props.posts" :key="post.path">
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
</template>
<script lang="ts" setup>
import type { ListProps } from './List.types'

const props = defineProps<ListProps>()

const { parseBlogDateString } = useBlog()
</script>
