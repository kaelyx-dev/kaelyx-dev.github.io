<template>
  <component
    :is="props.component"
    :class="[
      'base-row',
      {
        [`base-row--${props.align}`]: props.align !== 'stretch',
        [`base-row--gap-${props.gap}`]: props.gap !== 'm',
      },
    ]"
  >
    <slot />
  </component>
</template>

<script lang="ts" setup>
import type { RowProps } from './Row.type';

const props = withDefaults(defineProps<RowProps>(), {
  component: 'div',
  align: 'stretch',
  gap: 'm',
})
</script>
