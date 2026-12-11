<template>
    <BaseText component="p" :text="tagString" colour="primary" />
</template>
<script lang="ts" setup>
import type { BlogTagListProps } from "./BlogTagList.types"
const props = withDefaults(defineProps<BlogTagListProps>(), {
  tags: () => []
})

const tagString = computed(() => props.tags?.map((tag) => `#${tag}`).join(' ') ?? '')
</script>