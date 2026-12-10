<template>
  <component
    :is="props.component"
    :class="[
      'base-row',
      {
        [`base-row--${props.align}`]: props.align !== 'stretch',
        [`base-row--gap-${props.gap}`]: props.gap !== 'm',
        [`base-row--justify-${props.justify}`]: props.justify !== 'stretch',
      },
      backgroundClass,
    ]"
    :style="backgroundStyle"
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
  justify: 'stretch',
})

const { backgroundClass, backgroundStyle } = useBackground(() => props.background)
</script>
