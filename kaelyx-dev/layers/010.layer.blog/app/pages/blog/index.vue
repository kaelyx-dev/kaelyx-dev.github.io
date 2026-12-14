<template>
  <BaseColumn gap="s">
    <BaseText component="h1" text="Blog" />
    <BlogFilterAndSearch
      v-model:filtered="filteredPosts"
      :items="allPosts"
      :search-text="postSearchText"
      :get-tags="postTags"
      :get-category="postCategory"
      :get-title="postTitle"
      :get-date="postDate"
    />
  </BaseColumn>
  <BaseColumn>
    <ul class="blog-filter-results">
      <li v-for="entry in filteredPosts" :key="entry.path">
        <NuxtLink :to="entry.path">{{ entry.title }}</NuxtLink>
        <p v-if="entry.description">{{ entry.description }}</p>
        <p v-if="entry.date">{{ entry.date }}</p>
        <p v-if="entry.tags">{{ entry.tags.join(', ') }}</p>
        <p v-if="entry.category">{{ entry.category }}</p>
      </li>
    </ul>
  </BaseColumn>
</template>

<script lang="ts" setup>

definePageMeta({
  name: useBlog().BLOG_ROUTE_NAME,
  NavigationMeta: {
    order: 3,
    visible: {
      header: true,
      footer: true
    }
  }
})

const { getCollection } = useContent()

const { data: posts } = await getCollection('blog', ['title', 'path', 'description', 'date', 'tags', 'category'])

type Post = NonNullable<typeof posts.value>[number]

/** Stable reference to the full list, so the filter component is not re-run on every render. */
const allPosts = computed(() => posts.value ?? [])

/**
 * Text the search box matches against: the title and the brief description. Declared once so the
 * prop keeps the same reference.
 */
const postSearchText = (post: Post): string => `${post.title} ${post.description ?? ''}`

/** Tags and category of a post, for the filter chips and select. */
const postTags = (post: Post) => post.tags
const postCategory = (post: Post) => post.category

/** Title and publish date of a post, for the sort select. */
const postTitle = (post: Post) => post.title
const postDate = (post: Post) => post.date

/** Filled by BlogFilterAndSearch, filtered and sorted. The source list in posts is never changed. */
const filteredPosts = ref<Post[]>([])

</script>
