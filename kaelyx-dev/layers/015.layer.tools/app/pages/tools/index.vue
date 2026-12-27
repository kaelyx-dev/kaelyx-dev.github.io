<template>
  <BaseColumn gap="s">
    <BaseText component="h1" text="Tools" />
  </BaseColumn>
  <BaseColumn>
    <BaseRow v-if="tools.length" component="ul" class="tool-list" :columns="2" fill>
      <li v-for="tool in tools" :key="tool.slug">
        <ToolEntry
          :name="tool.name"
          :description="tool.description"
          :path="tool.path"
        />
      </li>
    </BaseRow>
    <BaseText v-else component="p" colour="secondary" text="No tools yet." />
  </BaseColumn>
</template>

<script lang="ts" setup>

definePageMeta({
  name: useTools().TOOLS_ROUTE_NAME,
  description: 'Free online developer tools.',
  NavigationMeta: {
    visible: {
      header: true,
      footer: false
    },
    order: 5,
  }
})

/** Every tool, sorted. Search and filter can be added later, e.g. with a shared FilterAndSearch component. */
const tools = useTools().list()

</script>
