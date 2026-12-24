<template>
  <ContentBlock slug="welcome" tag="section" />
  <FeaturesSocialList />
  <BaseColumn>
    <BaseText tag="h2" text="Promoted Posts" />
    <BlogList :posts="promotedPosts ?? []" :columns="3" />
  </BaseColumn>
  <BaseColumn>
    <BaseText tag="h2" text="Recent Posts" />
    <BlogList :posts="recentPosts ?? []" :columns="3" />
  </BaseColumn>
</template>

<script lang="ts" setup>
const { data: recentPosts } = await useBlog().getRecentPosts()
const { data: promotedPosts } = await useBlog().getPromotedPosts()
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