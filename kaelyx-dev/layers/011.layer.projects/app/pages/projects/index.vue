<template>
  <BaseColumn gap="s">
    <BaseText component="h1" text="Projects" />
    <BaseText component="p" text="Notable personal projects, for all projects please see my GitHub." />
  </BaseColumn>
  <BaseColumn>
    <ProjectsList title="" :projects="projects ?? []" />
  </BaseColumn>
</template>

<script lang="ts" setup>

definePageMeta({
  name: useProjects().PROJECT_ROUTE_NAME,
  description: 'Personal projects by Kaelyx.',
  NavigationMeta: {
    order: 2,
    visible: {
      header: true,
      footer: false
    }
  }
})

const { data: projects } = await useProjects().getProjects()
</script>
