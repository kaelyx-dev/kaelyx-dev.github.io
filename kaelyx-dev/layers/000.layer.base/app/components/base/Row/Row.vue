<template>
  <component
    :is="props.component"
    :class="[
      'base-row',
      {
        [`base-row--${props.align}`]: props.align !== 'stretch',
        [`base-row--gap-${props.gap}`]: props.gap !== 'm',
        [`base-row--justify-${props.justify}`]: props.justify !== 'stretch' && !props.columns,
        'base-row--nowrap': !props.wrap && !props.columns,
        'base-row--columns': !!props.columns,
        'base-row--fill': !!props.columns && props.fill,
      },
      backgroundClass,
    ]"
    :style="[backgroundStyle, columnsStyle]"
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
  wrap: true,
})

const { backgroundClass, backgroundStyle } = useBackground(() => props.background)

/** Custom properties read by the `base-row--columns` grid. Empty when `columns` is not set. */
const columnsStyle = computed(() => {
  if (!props.columns) return undefined
  return {
    '--base-row-columns': String(props.columns),
    ...(props.minItemWidth ? { '--base-row-min-item': props.minItemWidth } : {}),
  }
})
</script>
