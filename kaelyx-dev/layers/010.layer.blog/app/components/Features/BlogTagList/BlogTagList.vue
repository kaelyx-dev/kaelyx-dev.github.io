<template>
    <BaseRow gap="2xs">
      <BaseAction type="text" colour="primary" hover-colour="primary-hover" v-for="tag in props.tags" :key="tag" :href="generateSearchAndFilterQuery({ tags: [tag] })">{{ `#${tag}` }}</BaseAction>
    </BaseRow>
</template>
<script lang="ts" setup>
import type { BlogTagListProps } from "./BlogTagList.types"
const props = withDefaults(defineProps<BlogTagListProps>(), {
  tags: () => []
})

const { generateSearchAndFilterQuery } = useBlog()

</script>