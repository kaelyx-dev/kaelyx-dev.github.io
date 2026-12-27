<template>
    <component v-if="props.text || $slots.default" :is="props.component" :class="classes" :style="styles">
      {{ props.text }}<slot />
    </component>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { TextProps } from './Text.type';

const props = withDefaults(defineProps<TextProps>(), {
  component: 'span',
})

/** CSS value of the colour prop, or undefined when no valid colour is set. */
const colourValue = computed(() => resolveColour(props.colour))

const { backgroundClass, backgroundStyle } = useBackground(() => props.background)

const classes = computed(() => [
  'base-text',
  {
    'base-text--coloured': colourValue.value,
    [`base-text--fontsize-${props.fontSize}`]: props.fontSize,
  },
  backgroundClass.value,
])

/** Passes the colour to the stylesheet through a custom property, so the rule stays in _text.scss. */
const colourStyle = computed(() => colourValue.value ? { '--base-text-colour': colourValue.value } : undefined)

/** Vue merges an array of style objects and skips undefined entries. */
const styles = computed(() => [colourStyle.value, backgroundStyle.value])
</script>
