<template>
  <component
    :is="props.component"
    :class="[
      'base-section',
      {
        [`base-section--${props.width}`]: props.width !== 'fluid',
        [`base-section--gap-${props.gap}`]: props.gap !== 'm',
      },
      backgroundClass,
    ]"
    :style="backgroundStyle"
  >
    <slot />
  </component>
</template>

<script lang="ts" setup>
import type { SectionProps } from './Section.type';

const props = withDefaults(defineProps<SectionProps>(), {
  component: 'section',
  width: 'fluid',
  gap: 'm',
})

const { backgroundClass, backgroundStyle } = useBackground(() => props.background)
</script>
