<template>
  <ContentBlock slug="welcome" tag="section" />
  <FeaturesSocialList />
</template>

<script lang="ts" setup>
definePageMeta({
  name: 'Home',
  NavigationMeta: {
    order: 0,
    visible: {
      header: true,
      footer: true
    }
  }
})

</script>