<template>
  <section>
    <BaseRow justify="between">
      <BaseAction icon-size="h3" :href="parent?.path ?? ''" icon="arrow-left" :tooltip="`Back to ${parent?.name ?? ''} List`" />
      <FeaturesReadTime v-if="contentElement" :el="contentElement" />
      <BaseText component="p" text="Enable/Disable Reader Layout toggle widget"/>
      <BaseText component="p" text="Share Button"/>
    </BaseRow>
  </section>
  <article v-if="post">
    <BaseColumn>
      <BaseText component="h1" :text="post.title"/>
      <BaseRow justify="between">
        <p>Category: {{ post.category }}</p>
        <ul>
          <li v-for="tag in post.tags" :key="tag">{{ tag }}</li>
        </ul>
      </BaseRow>
      <ContentRenderer ref="contentElement" :value="post"/>
    </BaseColumn>
  </article>
</template>

<script lang="ts" setup>
const route = useRoute()
const { getPage } = useContent()
const parent = useNavigation().getParent()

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
