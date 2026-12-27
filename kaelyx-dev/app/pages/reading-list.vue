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
    NavigationMeta: {
        label: 'Reading list',
        parent: 'More'
    }
})

</script>