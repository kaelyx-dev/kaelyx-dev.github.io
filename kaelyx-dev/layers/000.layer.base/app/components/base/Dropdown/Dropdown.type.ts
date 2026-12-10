import type { OpensOn } from '#layers/base/shared/types/global.types'

export interface DropdownProps {
    /** Element for the root, e.g. 'li' when the dropdown is an item in a list. Defaults to 'div'. */
    as?: string
    /** Text for the default trigger button. Use the `label` slot for markup. */
    label?: string
    /** How the panel opens. Defaults to 'click'. */
    opensOn?: OpensOn
    /** Keeps the panel in the page flow below the trigger, e.g. for nested menus, rather than over the content. */
    inline?: boolean
    /**
     * Shows the panel until the page is hydrated, so its content is still usable without JavaScript, e.g.
     * navigation links. Leave it off where the content needs JavaScript anyway, e.g. a theme picker.
     */
    openWithoutJs?: boolean
    /**
     * Background colour of the panel: a theme colour (e.g. 'surface-raised', 'primary-subtle') or a hex
     * string. Defaults to 'surface-sunken', set in _dropdown.scss.
     */
    background?: Colour
}

/** Bound by the slots, so a custom trigger can control the dropdown. */
export interface DropdownSlotProps {
    open: boolean
    /** The resolved mode, never 'both'. */
    mode: Exclude<OpensOn, 'both'>
    toggle: () => void
    close: () => void
    /** ARIA attributes that link a toggle button to the panel. Bind them with v-bind. */
    triggerAttrs: { 'aria-expanded': boolean, 'aria-controls': string }
}
