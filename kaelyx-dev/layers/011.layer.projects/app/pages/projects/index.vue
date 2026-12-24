<template>
  <BaseColumn gap="s">
    <BaseText component="h1" text="Projects" />
    <BaseText component="p" text="Notable personal projects, for all projects please see my GitHub." />
  </BaseColumn>
  <BaseColumn>
    <BaseRow component="ul" class="blog-filter-results" :columns="2" fill>
      <li v-for="entry in projects" :key="entry.path">
        <ProjectsEntry :slug="entry.path" :name="entry.name" :description="entry.description" :tags="entry.tags" />
      </li>
    </BaseRow>
  </BaseColumn>
</template>

<script lang="ts" setup>

definePageMeta({
  name: useProjects().PROJECT_ROUTE_NAME,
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
const { data: projects } = await getCollection('projects', ['name', 'path', 'description', 'tags'])
</script>
