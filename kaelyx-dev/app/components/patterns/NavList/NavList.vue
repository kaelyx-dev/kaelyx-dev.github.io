<template>
    <ul
        v-if="props.items.length > 0"
        :class="[
            'nav-list',
            `nav-list--level-${props.level}`,
            `nav-list--${mode}`,
            { [`nav-list--gap-${props.gap}`]: props.gap },
        ]"
    >
        <template v-for="(item, index) in props.items" :key="item.id">
            <li v-if="props.separator && index > 0" class="nav-list__separator" aria-hidden="true">
                {{ props.separator }}
            </li>

            <BaseDropdown
                v-if="hasChildren(item)"
                as="li"
                :class="['nav-list__item', 'nav-list__item--has-children', { 'nav-list__item--active': isActive(item) }]"
                :open="isOpen(item)"
                :opens-on="mode"
                :inline="props.level > 0"
                open-without-js
                @update:open="setOpen(item, $event)"
            >
                <template v-if="!hasToggle(item)" #trigger>
                    <BaseAction :type="item.type" :href="item.path!" :target="item.target" :external="item.external">
                        <BaseText component="span" :text="item.name" />
                    </BaseAction>
                </template>
                <template #label>
                    <BaseText component="span" :text="item.name" />
                </template>

                <PatternsNavList
                    :items="childItems(item)"
                    :level="props.level + 1"
                    :opens-on="props.opensOn"
                    :active-exclude="props.activeExclude"
                />
            </BaseDropdown>

            <li v-else :class="['nav-list__item', { 'nav-list__item--active': isActive(item) }]">
                <BaseAction :type="item.type" :href="item.path!" :target="item.target" :external="item.external">
                    <BaseText component="span" :text="item.name" />
                </BaseAction>
            </li>
        </template>
    </ul>
</template>

<script lang="ts" setup>
import type { NavListProps } from './NavList.type'
import { isNavigationNodeActive } from '~~/shared/utils/navigation'

/**
 * Renders navigation nodes as a list. Items with children become a BaseDropdown, which handles opening,
 * closing and keyboard support; this component decides which items get a toggle and keeps one sub-menu
 * open per list.
 */
const props = withDefaults(defineProps<NavListProps>(), {
    items: () => [],
    level: 0,
    opensOn: 'click',
    activeExclude: () => []
})

const mode = useOpensOn(() => props.opensOn)

const route = useRoute()

/**
 * True when the item, or anything in its sub-menu, is the current page. Follows the route rather than
 * clicks, so it also works on first load, with back and forward, and is left alone by external links.
 */
const isActive = (item: NavigationNode) =>
    !props.activeExclude.includes(item.id) && isNavigationNodeActive(item, route.path)

const hasChildren = (item: NavigationNode) => item.children.length > 0

/** Group headings always need a button. Parent pages only do in click mode, where the button replaces the link. */
const hasToggle = (item: NavigationNode) => !item.path || mode.value === 'click'

/** In click mode the parent page is not a link itself, so it leads its own sub-menu instead. */
const childItems = (item: NavigationNode): NavigationNode[] =>
    item.path && mode.value === 'click' ? [{ ...item, children: [] }, ...item.children] : item.children

// One sub-menu open per list, so opening one closes its siblings
const openId = ref<string | null>(null)
const isOpen = (item: NavigationNode) => openId.value === item.id
const setOpen = (item: NavigationNode, value: boolean) => {
    if (value) openId.value = item.id
    else if (isOpen(item)) openId.value = null
}
</script>
