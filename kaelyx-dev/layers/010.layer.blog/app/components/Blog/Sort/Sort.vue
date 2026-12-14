<template>
  <FormSelect
    v-model="order"
    :options="SORT_OPTIONS"
    :label="props.label"
  />
</template>

<script lang="ts" setup>
import type { SortOrder } from '#layers/blog/shared/types/blog.types'
import type { SortProps } from './Sort.types'

const props = withDefaults(defineProps<SortProps>(), {
  label: 'Sort by',
})

const order = defineModel<SortOrder>({ required: true })

const { SORT_OPTIONS } = useBlog()
</script>
