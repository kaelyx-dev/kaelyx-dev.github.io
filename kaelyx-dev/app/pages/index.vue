<template>
  home page
  <ContentBlock slug="welcome" tag="section" />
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