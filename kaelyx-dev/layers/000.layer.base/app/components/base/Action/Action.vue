<template>
  <NuxtLink
    @click="() => emits('click')"
    :class="classes"
    v-if="props.href"
    :to="props.href"
    :target="props.target"
    :external="props.external"
    :title="props.tooltip"
    :style="styles"
  >
    <Icon v-if="props.icon && props.iconPosition === 'left'" class="action__icon" :name="props.icon" />
    <slot />
    <Icon v-if="props.icon && props.iconPosition === 'right'" class="action__icon" :name="props.icon" />
  </NuxtLink>
  <button :class="classes" v-else @click="() => emits('click')" :title="props.tooltip" :style="styles">
    <Icon v-if="props.icon && props.iconPosition === 'left'" class="action__icon" :name="props.icon" />
    <slot />
    <Icon v-if="props.icon && props.iconPosition === 'right'" class="action__icon" :name="props.icon" />
  </button>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { type ActionProps } from './Action.type';

const props = withDefaults(defineProps<ActionProps>(), {
  type: 'text',
  iconPosition: 'left'
})

const emits = defineEmits<{
  (e: 'click'): void;
}>();

/**
 * Sets the background prop through the action type's own --action--<type>-background property, so
 * the type's hover rules in _action.scss still apply.
 */
const styles = computed(() => {
  const background = resolveColour(props.background)
  return background ? { [`--action--${props.type}-background`]: background } : undefined
})

/** BEM classes shared by the link and button variants. */
const classes = computed(() => [
  'action',
  {
    [`action--${props.type}`]: props.type,
    'action--has-icon': props.icon,
    [`action--fontsize-${props.fontSize}`]: props.fontSize,
    [`action--icon-size-${props.iconSize}`]: props.icon && props.iconSize,
  }
])

</script>
