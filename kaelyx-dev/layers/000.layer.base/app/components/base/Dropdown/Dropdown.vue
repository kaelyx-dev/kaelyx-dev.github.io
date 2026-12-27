<template>
  <component
    :is="props.as"
    ref="root"
    :class="['dropdown', `dropdown--${mode}`, {
      'dropdown--open': open,
      'dropdown--inline': props.inline,
      'dropdown--collapsible': collapsible,
    }]"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
    @keydown.esc="onEscape"
  >
    <slot name="trigger" v-bind="slotProps">
      <button type="button" class="dropdown__trigger" v-bind="triggerAttrs" @click="onTrigger">
        <slot name="label" v-bind="slotProps">{{ props.label }}</slot>
      </button>
    </slot>

    <div :id="panelId" :class="['dropdown__panel', backgroundClass]" :style="backgroundStyle">
      <slot v-bind="slotProps" />
    </div>
  </component>
</template>

<script lang="ts" setup>
import type { DropdownProps, DropdownSlotProps } from './Dropdown.type'

/**
 * A trigger with a panel that opens on click, hover or both. Closes on Escape (returning focus to the
 * trigger), on a click outside, and when focus leaves it. Use v-model:open to control it from outside,
 * e.g. to keep only one of several dropdowns open.
 */
const props = withDefaults(defineProps<DropdownProps>(), {
  as: 'div',
  label: '',
  opensOn: 'click',
  inline: false,
  openWithoutJs: false,
})

const open = defineModel<boolean>('open', { default: false })

defineSlots<{
  trigger?: (props: DropdownSlotProps) => unknown
  label?: (props: DropdownSlotProps) => unknown
  default?: (props: DropdownSlotProps) => unknown
}>()

const root = ref<HTMLElement>()
const panelId = useId()
const mode = useOpensOn(() => props.opensOn)
// Applies to the panel, the visible box, rather than the root wrapper
const { backgroundClass, backgroundStyle } = useBackground(() => props.background)

// The panel is only hidden once hydrated when openWithoutJs is set, so it stays usable without JavaScript
const enhanced = ref(false)
const collapsible = computed(() => enhanced.value || !props.openWithoutJs)

const close = () => { open.value = false }
const toggle = () => { open.value = !open.value }

const triggerAttrs = computed(() => ({ 'aria-expanded': open.value, 'aria-controls': panelId }))
const slotProps = computed<DropdownSlotProps>(() => ({
  open: open.value,
  mode: mode.value,
  toggle,
  close,
  triggerAttrs: triggerAttrs.value,
}))

// A change of mode, e.g. a mouse plugged into a tablet, starts closed
watch(mode, close)

const isHover = () => mode.value === 'hover'
/** True for focus from the keyboard. Browsers match :focus-visible for that, but not for a mouse click. */
const isKeyboardFocus = (target: EventTarget | null) => target instanceof Element && target.matches(':focus-visible')
const contains = (target: EventTarget | null) => target instanceof Node && !!root.value?.contains(target)

/** In hover mode the button only opens, as hover or focus has usually opened the panel already. */
const onTrigger = () => {
  if (isHover()) open.value = true
  else toggle()
}

const onMouseEnter = () => {
  if (isHover()) open.value = true
}

/** Closes the panel, unless keyboard focus is still inside it. */
const onMouseLeave = () => {
  if (isHover() && !(isKeyboardFocus(document.activeElement) && contains(document.activeElement))) close()
}

/** Only keyboard focus opens the panel; a mouse click also focuses, and must not hold it open. */
const onFocusIn = (event: FocusEvent) => {
  if (isHover() && isKeyboardFocus(event.target)) open.value = true
}

const onFocusOut = (event: FocusEvent) => {
  if (!contains(event.relatedTarget)) close()
}

/** Escape closes the nearest open dropdown and returns focus to its trigger. */
const onEscape = (event: KeyboardEvent) => {
  if (!open.value) return
  event.stopPropagation()
  close()
  const trigger = Array.from(root.value?.children ?? []).find(child => !child.classList.contains('dropdown__panel'))
  if (trigger instanceof HTMLElement) trigger.focus()
}

/** Closes on a click outside. Focus events miss this where buttons are not focused on click (Safari). */
const onDocumentPointerDown = (event: PointerEvent) => {
  if (!contains(event.target)) close()
}

// Only listens while open, so a page full of dropdowns adds no work to every click
watch(open, (value) => {
  if (!import.meta.client) return
  if (value) document.addEventListener('pointerdown', onDocumentPointerDown)
  else document.removeEventListener('pointerdown', onDocumentPointerDown)
})

onMounted(() => { enhanced.value = true })
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointerDown))
</script>
