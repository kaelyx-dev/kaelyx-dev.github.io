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
  NavigationMeta: {
    order: 0,
    visible: {
      header: true,
      footer: false
    }
  }
})

// Set here as useKv() cannot be used inside definePageMeta
const siteName = useKv().get('site.name')
useSeoMeta({
  description: `${siteName} is a full stack software developer based in Newcastle upon Tyne. Browse projects, blog posts and free developer tools.`
})

</script>