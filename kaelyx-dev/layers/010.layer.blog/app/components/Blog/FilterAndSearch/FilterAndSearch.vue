<template>
  <BaseColumn gap="3xs">
    <BaseRow gap="xs">
      <FormInput
        :model-value="filters.title"
        type="search"
        label="Search"
        placeholder="Search posts"
        autocomplete="off"
        @update:model-value="filters.title = String($event)"
      />
      <BaseRow>
        <FormSelect
          v-if="categoryOptions.length"
          v-model="filters.category"
          :options="categoryOptions"
          label="Category"
        />
        <BlogSort
          v-if="canSort"
          v-model="filters.sort"
        />
      </BaseRow>
    </BaseRow>
    <BaseRow justify="between" align="center">
      <FormChipGroup
      v-if="tagOptions.length"
      v-model="filters.tags"
      :options="tagOptions"
      label="Tags"
      hide-label
      />
      <!-- <BaseAction type="text" tooltip="Clear the search, filters and sort order" :action="clearFilters">Clear</BaseAction> -->
    </BaseRow>
  </BaseColumn>
</template>

<script lang="ts" setup generic="T">
import type { FilterAndSearchProps } from './FilterAndSearch.types'

const props = defineProps<FilterAndSearchProps<T>>()

const filtered = defineModel<T[]>('filtered', { default: () => [] })

const {
  createSearchAndFilterState,
  getCategoryOptions,
  getTagOptions,
  filterAndSortPosts,
  syncSearchAndFilterQuery,
} = useBlog()

const filters = ref(createSearchAndFilterState())

const canSort = computed(() => Boolean(props.getTitle && props.getDate))
const categoryOptions = computed(() => getCategoryOptions(props.items, props.getCategory))
const tagOptions = computed(() => getTagOptions(props.items, props.getTags))
const result = computed(() => filterAndSortPosts(props.items, filters.value, props))

const clearFilters = (): void => {
  filters.value = createSearchAndFilterState()
}


watch(result, (next) => {
  if (!sameItems(next, filtered.value)) {
    filtered.value = next
  }
}, { immediate: true })

syncSearchAndFilterQuery(filters, { categoryOptions, tagOptions })
</script>
