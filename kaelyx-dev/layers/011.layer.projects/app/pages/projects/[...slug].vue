<template>
  <section v-if="project">
  </section>
  <article v-if="project">
    <BaseColumn>  
      <BaseText component="h1" :text="project.title" />
      <ContentRenderer :value="project" />
    </BaseColumn>
  </article>
</template>

<script lang="ts" setup>
const route = useRoute()
const { getPage } = useContent()

const { data: project } = await getPage('projects', { path: route.path })

if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

definePageMeta({
  NavigationMeta: {
    parent: 'Projects',
    visible: { header: false, footer: false }
  }
})
</script>
