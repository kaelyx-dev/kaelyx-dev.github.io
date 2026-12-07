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
}
