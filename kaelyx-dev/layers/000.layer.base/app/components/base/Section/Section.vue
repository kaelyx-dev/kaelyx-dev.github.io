<template>
  <component
    :is="props.component"
    :class="[
      'base-section',
      {
        [`base-section--${props.width}`]: props.width !== 'fluid',
        [`base-section--gap-${props.gap}`]: props.gap !== 'm',
        'base-section--flush': props.flush,
      },
      backgroundClass,
    ]"
    :style="backgroundStyle"
  >
    <slot name="title">
      <BaseText
        v-if="props.title"
        class="base-section__title"
        :component="props.titleComponent"
        :text="props.title"
        :font-size="props.titleSize"
        :colour="props.titleColour"
        :background="props.titleBackground"
      />
    </slot>
    <slot />
  </component>
</template>

<script lang="ts" setup>
import type { SectionProps } from './Section.type';

const props = withDefaults(defineProps<SectionProps>(), {
  component: 'section',
  width: 'fluid',
  gap: 'm',
  titleComponent: 'h6',
})

const { backgroundClass, backgroundStyle } = useBackground(() => props.background)
</script>
