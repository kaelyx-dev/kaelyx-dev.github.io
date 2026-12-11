<template>
  <BaseColumn gap="s">
    <BaseText component="h1" text="Projects" />
    <BaseText component="p" text="Projects Search and Filter here" />
  </BaseColumn>
  <BaseColumn>
    <ul>
      <li v-for="entry in projects" :key="entry.path">
        <NuxtLink :to="entry.path">{{ entry.title }}</NuxtLink>
        <p v-if="entry.description">{{ entry.description }}</p>
      </li>
    </ul>
  </BaseColumn>
</template>

<script lang="ts" setup>

definePageMeta({
  name: 'Projects',
  NavigationMeta: {
    order: 2,
    visible: {
      header: true,
      footer: true
    }
  }
})

const { getCollection } = useContent()

// Only the fields the listing needs, so full bodies are not shipped in the payload
const { data: projects } = await getCollection('projects', ['title', 'path', 'description', 'date', 'tags'])
</script>
