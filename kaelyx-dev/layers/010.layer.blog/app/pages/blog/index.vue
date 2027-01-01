<template>
  <BaseColumn gap="s">
    <BaseRow justify="start" align="center" gap="xs">
      <BaseText component="h1" text="Blog" />
      <BaseAction :href="BLOG_RSS_FEED_PATH" icon="rss" font-size="h3" tooltip="RSS Feed" target="_blank"/>
    </BaseRow>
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
    <BlogList title="" class="blog-filter-results" :posts="filteredPosts" />
  </BaseColumn>
</template>

<script lang="ts" setup>

definePageMeta({
  name: useBlog().BLOG_ROUTE_NAME,
  NavigationMeta: {
    order: 3,
    visible: {
      header: true,
      footer: false
    }
  }
})

// Set here as useKv() cannot be used inside definePageMeta
const siteName = useKv().get('site.name')
useSeoMeta({
  description: `Blog posts by ${siteName}.`
})

const { data: posts } = await useBlog().getPosts()

type Post = NonNullable<typeof posts.value>[number]


const allPosts = computed(() => posts.value ?? [])


const postSearchText = (post: Post): string => `${post.title} ${post.description ?? ''}`

const postTags = (post: Post) => post.tags
const postCategory = (post: Post) => post.category

const postTitle = (post: Post) => post.title
const postDate = (post: Post) => post.date


const filteredPosts = ref<Post[]>([])

</script>
