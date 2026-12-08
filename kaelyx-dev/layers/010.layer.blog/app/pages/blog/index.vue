<template>
  <ul>
    <li v-for="entry in posts" :key="entry.path">
      <NuxtLink :to="entry.path">{{ entry.title }}</NuxtLink>
      <p v-if="entry.description">{{ entry.description }}</p>
      <p v-if="entry.date">{{ entry.date }}</p>
      <p v-if="entry.tags">{{ entry.tags.join(', ') }}</p>
      <p v-if="entry.category">{{ entry.category }}</p>
    </li>
  </ul>
</template>

<script lang="ts" setup>

definePageMeta({
  name: 'Blog',
  NavigationMeta: {
    order: 3,
    visible: {
      header: true,
      footer: true
    }
  }
})

const { getCollection } = useContent()

// Only the fields the listing needs, so full bodies are not shipped in the payload
const { data: posts } = await getCollection('blog', ['title', 'path', 'description', 'date', 'tags', 'category'])
</script>
