<template>
  <hr
    :class="[
      'base-separator',
      `base-separator--${props.orientation}`,
      {
        [`base-separator--padding-${props.padding}`]: props.padding,
        [`base-separator--padding-top-${props.paddingTop}`]: props.paddingTop,
        [`base-separator--padding-right-${props.paddingRight}`]: props.paddingRight,
        [`base-separator--padding-bottom-${props.paddingBottom}`]: props.paddingBottom,
        [`base-separator--padding-left-${props.paddingLeft}`]: props.paddingLeft,
      },
    ]"
    :aria-orientation="props.orientation"
    :style="styles"
  >
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { SeparatorProps } from './Separator.type';

const props = withDefaults(defineProps<SeparatorProps>(), {
  orientation: 'horizontal',
})

const widthValue = computed(() => typeof props.width === 'number' ? `${props.width}px` : props.width || undefined)

const colourValue = computed(() => resolveColour(props.colour))

const styles = computed(() => ({
  '--base-separator-width': widthValue.value,
  '--base-separator-colour': colourValue.value,
}))
</script>
