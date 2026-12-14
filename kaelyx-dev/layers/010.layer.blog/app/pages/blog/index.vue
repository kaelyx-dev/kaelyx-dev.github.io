<template>
  <BaseColumn gap="s">
    <BaseText component="h1" text="Blog" />
    <BaseText component="p" text="Blog Search and Filter here" />
  </BaseColumn>
  <BaseColumn>
    {{ allTags }}
    {{ allCategories }}
    <ul>
      <li v-for="entry in posts" :key="entry.path">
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

const allTags = posts.value?.flatMap(post => post.tags ?? []) ?? []
const allCategories = posts.value?.flatMap(post => post.category ? [post.category] : []) ?? []


</script>
