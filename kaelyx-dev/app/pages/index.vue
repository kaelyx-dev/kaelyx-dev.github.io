<template>
  <BaseText component="h1" text="Hello World!" />
  <ContentBlock slug="welcome" tag="section" />
  <FeaturesSocialList />
  <BlogList v-if="pinnedPosts?.length" title="Pinned Post" :posts="pinnedPosts" :columns="1" :max-width-divisor="2" />
  <BlogList title="Recent Posts" :posts="recentPosts ?? []" :columns="3" :limit="3" />
  <ProjectsList title="Promoted Projects" :projects="promotedProjects ?? []" :columns="3" :limit="3" />
</template>

<script lang="ts" setup>
const { data: pinnedPosts } = await useBlog().getPinnedPosts({ count: 1 })
const { data: recentPosts } = await useBlog().getRecentPosts()
const { data: promotedPosts } = await useBlog().getPromotedPosts()
const { data: promotedProjects } = await useProjects().getPromotedProjects()
definePageMeta({
  name: 'Home',
  title: 'Full Stack Developer in Newcastle upon Tyne',
  description: 'Kaelyx is a full stack software developer based in Newcastle upon Tyne. Browse projects, blog posts and free developer tools.',
  NavigationMeta: {
    order: 0,
    visible: {
      header: true,
      footer: false
    }
  }
})

</script>