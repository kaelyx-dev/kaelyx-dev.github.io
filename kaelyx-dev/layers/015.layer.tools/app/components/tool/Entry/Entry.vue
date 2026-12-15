<template>
  <BaseAction :href="props.path" :label="props.name">
    <BaseColumn gap="3xs">
      <BaseColumn gap="2xs">
        <BaseText colour="primary" component="h2" font-size="h6" :text="props.name" />
        <BaseText v-if="props.description" colour="secondary" component="p" font-size="p2" :text="props.description" />
      </BaseColumn>
    </BaseColumn>
  </BaseAction>
</template>

<script lang="ts" setup>

import type { ToolEntryProps } from './Entry.types'

const props = withDefaults(defineProps<ToolEntryProps>(), {
  description: '',
})
</script>
