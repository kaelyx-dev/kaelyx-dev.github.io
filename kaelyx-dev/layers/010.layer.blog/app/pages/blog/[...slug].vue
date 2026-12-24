<template>
  <section>
    <BaseRow justify="between" align="center">
      <BaseAction icon-size="h3" :href="parent?.path ?? ''" icon="arrow-left" :tooltip="`Back to ${parent?.name ?? ''} List`" />
      
      <BaseRow>
        <BaseRow gap="xs">
          <ThemeSwitcher label-position="left" label="Reader Theme:"/>
          <BaseRow gap="2xs">
            <BaseAction tooltip="Increase Font Size" icon-size="h3" icon="font-increase" @click="increaseFontSize" />
            <BaseAction tooltip="Decrease Font Size" icon-size="h3" icon="font-decrease" @click="decreaseFontSize" />
            <BaseAction tooltip="Reset Font Size" icon-size="h3" icon="font-reset" @click="resetFontSize" />
          </BaseRow>
        </BaseRow>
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
          <FeaturesReadTime v-if="post?.wordCount" :count="post.wordCount" />
        </BaseRow>
        <FeaturesBlogTagList :tags="post.tags" />
      </BaseRow>
      <ContentRenderer class="blog-post-content" :style="fontSizeStyle" :value="post"/>
    </BaseColumn>
  </article>
</template>

<script lang="ts" setup>
const route = useRoute()
const { getPage } = useContent()
const parent = useNavigation().getParent()
const { generateSearchAndFilterQuery } = useBlog()
const { fontSizeStyle, increaseFontSize, decreaseFontSize, resetFontSize } = useReaderFontSize()

useThemeScope('blog-post')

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
