<template>
  <section>
    <BaseRow justify="between" align="center">
      <BaseAction icon-size="h3" :href="parent?.path ?? ''" icon="arrow-left" :tooltip="`Back to ${parent?.name ?? ''} List`" />
      <BaseRow align="center">
        <FeaturesReadTime v-if="contentElement" :el="contentElement" />
        <BaseRow gap="2xs">
          <FeaturesShare text="Check out this blog post!" tooltip="Share this post" />
          <FeaturesCopy />
        </BaseRow>
      </BaseRow>
    </BaseRow>
  </section>
  <article v-if="post">
    <BaseColumn>
      <BaseText component="h1" :text="post.title"/>
      <BaseRow justify="between">
        <BaseRow>
          <BaseText component="p" text="Published: ">
            <BaseText component="span" :text="post.date" colour="primary" />
          </BaseText>
          <BaseText component="p" text="Category: ">
            <BaseAction type="text" colour="primary" hover-colour="primary-hover" :href="generateSearchAndFilterQuery({ category: post.category })">{{ `#${post.category}` }}</BaseAction>
          </BaseText>
        </BaseRow>
        <FeaturesBlogTagList :tags="post.tags" />
      </BaseRow>
      <ContentRenderer ref="contentElement" :value="post"/>
    </BaseColumn>
  </article>
</template>

<script lang="ts" setup>
const route = useRoute()
const { getPage } = useContent()
const parent = useNavigation().getParent()
const { generateSearchAndFilterQuery } = useBlog()
const contentElement = ref<HTMLElement | undefined>()

const { data: post } = await getPage('blog', { path: route.path })

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

useSeoMeta({
  title: () => post.value?.title,
  description: () => post.value?.description
})

definePageMeta({
  NavigationMeta: {
    parent: 'Blog',
    visible: { header: false, footer: false },
  }
})
</script>
