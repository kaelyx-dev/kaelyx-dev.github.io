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
    description: 'Links to websites and projects that Kaelyx finds interesting or noteworthy.',
    NavigationMeta: {
        label: 'Links',
        parent: 'More'
    }
})

</script>