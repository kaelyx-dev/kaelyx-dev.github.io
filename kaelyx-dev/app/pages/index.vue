<template>
  <ContentBlock slug="welcome" tag="section" />
  <FeaturesSocialList />

  <BlogList :posts="recentPosts ?? []" :columns="3" />
</template>

<script lang="ts" setup>
const { data: recentPosts } = await useBlog().getRecentPosts()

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