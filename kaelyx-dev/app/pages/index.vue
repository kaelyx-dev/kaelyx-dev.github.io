<template>
  <ContentBlock slug="welcome" tag="section" />
  <FeaturesSocialList />
  <BlogList title="Recent Posts" :posts="recentPosts ?? []" :columns="3" />
  <ProjectsList title="Promoted Projects" :projects="promotedProjects ?? []" :columns="3" :limit="3" />
</template>

<script lang="ts" setup>
const { data: recentPosts } = await useBlog().getRecentPosts()
const { data: promotedPosts } = await useBlog().getPromotedPosts()
const { data: promotedProjects } = await useProjects().getPromotedProjects()
definePageMeta({
  name: 'Home',
  NavigationMeta: {
    order: 0,
    visible: {
      header: true,
      footer: false
    }
  }
})

</script>