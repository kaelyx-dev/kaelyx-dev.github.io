<template>
  <BaseColumn gap="2xs">
    <BaseText component="h1" text="Links" />
    <BaseText component="p" text="Links to things I found interesting or noteworthy" />
  </BaseColumn>
  <ContentBlock slug="links" tag="section" />
</template>

<script lang="ts" setup>

definePageMeta({
    name: 'Links',
    title: 'Links',
    NavigationMeta: {
        label: 'Links',
        parent: 'More'
    }
})

// Set here as useKv() cannot be used inside definePageMeta
const siteName = useKv().get('site.name')
useSeoMeta({
    description: `Links to websites and projects that ${siteName} finds interesting or noteworthy.`
})

</script>