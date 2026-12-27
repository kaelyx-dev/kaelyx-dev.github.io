<template>
  <component
    :is="props.component"
    :class="[
      'base-column',
      {
        [`base-column--${props.align}`]: props.align !== 'stretch',
        [`base-column--gap-${props.gap}`]: props.gap !== 'm',
        [`base-column--justify-${props.justify}`]: props.justify !== 'start',
      },
      backgroundClass,
    ]"
    :style="backgroundStyle"
  >
    <slot />
  </component>
</template>

<script lang="ts" setup>
import type { ColumnProps } from './Column.type';

const props = withDefaults(defineProps<ColumnProps>(), {
  component: 'div',
  align: 'stretch',
  gap: 'm',
  justify: 'start',
})

const { backgroundClass, backgroundStyle } = useBackground(() => props.background)
</script>
