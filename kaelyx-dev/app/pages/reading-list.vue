<template>
  <BaseColumn gap="xs">
    <BaseText component="h1" text="Reading list" />
    <BaseText component="p" text="A list of books I have read or plan to read" />
  </BaseColumn>
  <ContentBlock slug="reading-list" tag="section" />
</template>

<script lang="ts" setup>

definePageMeta({
    name: 'Reading list',
    title: 'Reading list',
    NavigationMeta: {
        label: 'Reading list',
        parent: 'More'
    }
})

// Set here as useKv() cannot be used inside definePageMeta
const siteName = useKv().get('site.name')
useSeoMeta({
    description: `Books ${siteName} is reading, has read or plans to read.`
})

</script>