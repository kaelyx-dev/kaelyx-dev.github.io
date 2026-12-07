<template>
    <ul
        v-if="props.items.length > 0"
        ref="root"
        :class="['nav-list', `nav-list--level-${props.level}`, `nav-list--${mode}`, { 'nav-list--enhanced': enhanced }]"
    >
        <li
            v-for="(item, index) in props.items"
            :key="item.id"
            :class="['nav-list__item', {
                'nav-list__item--has-children': hasChildren(item),
                'nav-list__item--open': isOpen(item),
            }]"
            @mouseenter="onMouseEnter(item)"
            @mouseleave="onMouseLeave(item, $event)"
            @focusin="onFocusIn(item, $event)"
            @focusout="onFocusOut(item, $event)"
            @keydown.esc="onEscape(item, $event)"
        >
            <BaseAction v-if="item.path && !hasToggle(item)" :type="item.type" :href="item.path" :target="item.target" :external="item.external">
                <BaseText component="span" :text="item.name" />
            </BaseAction>

            <template v-if="hasChildren(item)">
                <button
                    v-if="hasToggle(item)"
                    type="button"
                    class="nav-list__toggle"
                    :aria-expanded="isOpen(item)"
                    :aria-controls="childListId(index)"
                    @click="onToggle(item)"
                >
                    <BaseText component="span" :text="item.name" />
                </button>
                <PatternsNavList
                    :id="childListId(index)"
                    :items="childItems(item)"
                    :level="props.level + 1"
                    :opens-on="props.opensOn"
                />
            </template>
        </li>
    </ul>
</template>

<script lang="ts" setup>
import type { NavListProps } from './NavList.type'

const props = withDefaults(defineProps<NavListProps>(), {
    items: () => [],
    level: 0,
    opensOn: 'click'
})

const root = ref<HTMLElement>()
const uid = useId()
const childListId = (index: number) => `${uid}-${index}`

const hasChildren = (item: NavigationNode) => item.children.length > 0

// 'both' is hover where the main pointer can hover (a mouse) and click on touch screens. The server cannot
// tell which, so it renders click until mounted. Child lists get 'both' too and resolve it themselves.
const HOVER_QUERY = '(hover: hover) and (pointer: fine)'
const canHover = ref(false)
const mode = computed<Exclude<NavigationOpensOn, 'both'>>(() =>
    props.opensOn === 'both' ? (canHover.value ? 'hover' : 'click') : props.opensOn)

let hoverQuery: MediaQueryList | undefined
const onHoverQueryChange = () => {
    canHover.value = hoverQuery?.matches ?? false
    openId.value = null
}

/** Group headings always need a button. Parent pages only do in click mode, where the button replaces the link. */
const hasToggle = (item: NavigationNode) => hasChildren(item) && (!item.path || mode.value === 'click')

/** In click mode the parent page is not a link itself, so it leads its own sub-menu instead. */
const childItems = (item: NavigationNode): NavigationNode[] =>
    item.path && mode.value === 'click' ? [{ ...item, children: [] }, ...item.children] : item.children

// Sub-menus are only hidden once hydrated, so they stay usable without JavaScript
const enhanced = ref(false)

// One sub-menu open per list, so opening one closes its siblings
const openId = ref<string | null>(null)
const isOpen = (item: NavigationNode) => openId.value === item.id
const setOpen = (item: NavigationNode, value: boolean) => {
    if (value) openId.value = item.id
    else if (isOpen(item)) openId.value = null
}

const isHover = () => mode.value === 'hover'
/** True for focus from the keyboard. Browsers match :focus-visible for that, but not for a mouse click. */
const isKeyboardFocus = (target: EventTarget | null) => target instanceof Element && target.matches(':focus-visible')
const contains = (event: Event, target: EventTarget | null) => target instanceof Node && (event.currentTarget as HTMLElement).contains(target)

/** In hover mode the button only opens, as hover or focus has usually opened the menu already. */
const onToggle = (item: NavigationNode) => setOpen(item, isHover() || !isOpen(item))

const onMouseEnter = (item: NavigationNode) => {
    if (isHover() && hasChildren(item)) setOpen(item, true)
}

/** Closes the sub-menu, unless keyboard focus is still inside it. */
const onMouseLeave = (item: NavigationNode, event: MouseEvent) => {
    if (isHover() && !(isKeyboardFocus(document.activeElement) && contains(event, document.activeElement))) setOpen(item, false)
}

/** Only keyboard focus opens a sub-menu; a mouse click also focuses, and must not hold the menu open. */
const onFocusIn = (item: NavigationNode, event: FocusEvent) => {
    if (isHover() && hasChildren(item) && isKeyboardFocus(event.target)) setOpen(item, true)
}

const onFocusOut = (item: NavigationNode, event: FocusEvent) => {
    if (!contains(event, event.relatedTarget)) setOpen(item, false)
}

/** Escape closes the nearest open sub-menu and returns focus to the item that opened it. */
const onEscape = (item: NavigationNode, event: KeyboardEvent) => {
    if (!isOpen(item)) return
    event.stopPropagation()
    setOpen(item, false)
    const trigger = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(':scope > .nav-list__toggle, :scope > a')
    trigger?.focus()
}

/** Closes on a click outside the list. Focus events miss this where buttons are not focused on click (Safari). */
const onDocumentPointerDown = (event: PointerEvent) => {
    if (openId.value && !(event.target instanceof Node && root.value?.contains(event.target))) openId.value = null
}

onMounted(() => {
    enhanced.value = true
    document.addEventListener('pointerdown', onDocumentPointerDown)
    if (props.opensOn === 'both') {
        hoverQuery = window.matchMedia(HOVER_QUERY)
        canHover.value = hoverQuery.matches
        // e.g. a mouse plugged into a tablet
        hoverQuery.addEventListener('change', onHoverQueryChange)
    }
})
onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onDocumentPointerDown)
    hoverQuery?.removeEventListener('change', onHoverQueryChange)
})
</script>
