<template>
  <BaseColumn gap="2xs" class="tool-page__header">
    <BaseText component="h1" :text="tool.name" />
    <BaseText component="p" colour="secondary" font-size="p2" :text="tool.description" />
  </BaseColumn>
  <BaseColumn class="tool-page__body">
    <component :is="toolComponent" />
  </BaseColumn>
</template>

<script lang="ts" setup>
/**
 * Page for every tool. The tools module gives each tool a route that uses this component, with the
 * tool's slug in the route meta. It shows a standard header, then the tool's own component.
 */
const route = useRoute()
const slug = route.meta.toolSlug
const found = slug ? useTools().get(slug) : undefined

if (!found) {
  throw createError({ statusCode: 404, statusMessage: 'Tool not found', fatal: true })
}
const tool = found

useSeoMeta({
  title: tool.name,
  description: tool.description,
})

/** Loaded on demand, so the code of a tool is only fetched on its own page. */
const toolComponent = defineAsyncComponent(tool.component)
</script>
