<template>
  <NuxtLink
    :class="classes"
    v-if="props.href"
    :to="props.href"
    :target="props.target"
    :external="props.external"
    :trailing-slash="trailingSlash"
    :title="props.tooltip"
    :style="styles"
  >
    <Icon v-if="props.icon && props.iconPosition === 'left'" class="action__icon" :name="props.icon" />
    <slot />
    <Icon v-if="props.icon && props.iconPosition === 'right'" class="action__icon" :name="props.icon" />
  </NuxtLink>
  <button :class="classes" v-else type="button" @click="handleClick" :title="props.tooltip" :style="styles">
    <Icon v-if="props.icon && props.iconPosition === 'left'" class="action__icon" :name="props.icon" />
    <slot />
    <Icon v-if="props.icon && props.iconPosition === 'right'" class="action__icon" :name="props.icon" />
  </button>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { isFilePath } from '#layers/base/shared/utils/path'
import { type ActionHandler, type ActionProps } from './Action.type';

const props = withDefaults(defineProps<ActionProps>(), {
  type: 'text',
  iconPosition: 'left'
})

/** Page links end in a slash to match how pages are served. Links to files and other sites are left as written. */
const trailingSlash = computed<'append' | undefined>(() => {
  const { href } = props
  if (typeof href !== 'string') return 'append'
  return href.startsWith('/') && !isFilePath(href) ? 'append' : undefined
})

/**
 * Runs the button's handler. `onClick` is declared as a prop rather than an emit (see Action.type.ts),
 * so it is called directly here instead of being emitted. Vue flattens the props union, which types
 * both handlers as `never` here, hence the cast.
 */
function handleClick(event: MouseEvent) {
  const handler = (props.action ?? props.onClick) as ActionHandler | undefined
  handler?.(event)
}

/**
 * Sets the background, colour and hoverColour props through the action type's own
 * --action--<type>-* properties, so the type's state rules in _action.scss still apply.
 */
const styles = computed(() => {
  const background = resolveColour(props.background)
  const colour = resolveColour(props.colour)
  const hoverColour = resolveColour(props.hoverColour)
  if (!background && !colour && !hoverColour) return undefined

  return {
    ...(background && { [`--action--${props.type}-background`]: background }),
    ...(colour && { [`--action--${props.type}-color`]: colour }),
    ...(hoverColour && { [`--action--${props.type}-hover-color`]: hoverColour }),
  }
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
