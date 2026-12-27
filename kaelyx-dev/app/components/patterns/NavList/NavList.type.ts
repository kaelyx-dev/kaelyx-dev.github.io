import type { SpaceToken } from '#layers/base/shared/types/style.types'

export interface NavListProps {
    items: NavigationNode[]
    /** Nesting depth, 0 for the top-level list. Set by NavList itself for child lists. */
    level?: number
    /**
     * How sub-menus open. With 'hover', a parent page stays a link and its sub-menu opens on hover or
     * keyboard focus. With 'click', the parent becomes a toggle button and its page is the first link
     * in the sub-menu. With 'both', it is 'hover' on devices with a mouse and 'click' on touch screens.
     * Defaults to 'click'.
     */
    opensOn?: NavigationOpensOn
    /**
     * IDs of items that never get the `nav-list__item--active` modifier. Only the listed item is affected:
     * its parent is still marked active when the current page is inside it. Passed down to child lists.
     */
    activeExclude?: string[]
    /**
     * Text shown between items, e.g. '|' or '/'. Hidden from screen readers. Without it, no separator is
     * shown. Only applies to this list, not its sub-menus.
     */
    separator?: string
    /**
     * Space token for the gap between items, and on each side of a separator. Defaults to `xs-s`.
     * Only applies to this list, not its sub-menus.
     */
    gap?: SpaceToken
}
