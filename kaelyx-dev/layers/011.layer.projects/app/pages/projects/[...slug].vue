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

      <BaseRow justify="between">
        <BaseColumn gap="xs">
          <BaseText component="h1" :text="project.name" />
          <BaseText component="p" :text="project.description" colour="primary" />
        </BaseColumn>
        <BaseRow>
          <BaseText component="p" :text="project.tags.map(e => `#${e}`).join(', ')" colour="primary" />
        </BaseRow>
      </BaseRow>

      <BaseSection gap="2xs" title="Project Information">
        <BaseSeparator orientation="horizontal" />

        <BaseRow gap="4xs">
          <BaseSection gap="3xs" title="Documentation" v-if="project.additional_info?.documentation">
            <BaseAction component="p":href="project.additional_info?.documentation" colour="primary">{{ project.additional_info?.documentation }}</BaseAction>
          </BaseSection>
          
          <BaseSection gap="3xs" title="NPM" v-if="project.additional_info?.npm">
            <BaseAction colour="primary" :href="project.additional_info.npm">{{ project.additional_info.npm }}</BaseAction>
          </BaseSection>
          
          <BaseSection gap="3xs" title="Repository" v-if="project.additional_info?.repository">
            <BaseAction colour="primary" :href="project.additional_info.repository">{{ project.additional_info.repository }}</BaseAction>
          </BaseSection>
          
          <BaseSection gap="3xs" title="Live" v-if="project.additional_info?.live_link">
            <BaseAction colour="primary" :href="project.additional_info.live_link">{{ project.additional_info.live_link }}</BaseAction>
          </BaseSection>
          
          <BaseSection gap="2xs" title="Licence" v-if="project.additional_info?.license">
            <BaseText component="p" :text="project.additional_info?.license" colour="primary" />
          </BaseSection>
        </BaseRow>
        
        <BaseSeparator orientation="horizontal" />
      </BaseSection>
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

useSeoMeta({
  title: () => project.value?.name,
  description: () => project.value?.description
})

definePageMeta({
  NavigationMeta: {
    parent: 'Projects',
    visible: { header: false, footer: false }
  }
})
</script>
