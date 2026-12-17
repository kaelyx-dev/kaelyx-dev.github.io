<template>
  <section v-if="project">
    <BaseRow justify="between" align="center">
      <BaseAction icon-size="h3" :href="parent?.path ?? ''" icon="arrow-left" :tooltip="`Back to ${parent?.name ?? ''} List`" />
      <BaseRow>
        <FeaturesShare text="Check out this project!" tooltip="Share this project" />
        <FeaturesCopy />
      </BaseRow>
    </BaseRow>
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
const parent = useNavigation().getParent()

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
