<template>
  <NuxtLink
    @click="() => emits('click')"
    :class="classes"
    v-if="props.href"
    :to="props.href"
    :target="props.target"
    :external="props.external"
    :title="props.tooltip"
  >
    <Icon v-if="props.icon && props.iconPosition === 'left'" class="action__icon" :name="props.icon" />
    <slot />
    <Icon v-if="props.icon && props.iconPosition === 'right'" class="action__icon" :name="props.icon" />
  </NuxtLink>
  <button :class="classes" v-else @click="() => emits('click')" :title="props.tooltip">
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
