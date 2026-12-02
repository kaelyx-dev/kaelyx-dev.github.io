<template>
  <ContentRenderer v-if="entry" :value="entry" :tag="props.tag" :class="{ prose: props.prose }" />
  <slot v-else name="fallback" />
</template>

<script lang="ts" setup>
import type { ContentBlockProps } from './ContentBlock.type'

const props = withDefaults(defineProps<ContentBlockProps>(), {
  tag: 'div',
  prose: true
})

const { data: entry } = await useContent().getContent(props.slug)
</script>
