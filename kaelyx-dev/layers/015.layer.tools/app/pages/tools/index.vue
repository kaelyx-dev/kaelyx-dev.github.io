<template>
  <BaseColumn gap="s">
    <BaseText component="h1" text="Tools" />
    <BaseText component="p" text="Tools Search and Filter here" />
  </BaseColumn>
  <BaseColumn>
  </BaseColumn>
</template>

<script lang="ts" setup>

definePageMeta({
  name: 'Tools',
  NavigationMeta: {
    visible: {
      header: true,
      footer: true
    },
    order: 5,
  }
})

</script>