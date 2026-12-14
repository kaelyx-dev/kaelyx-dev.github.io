import type { RouteLocationRaw } from 'vue-router'
import type { IconName } from '#icons'
import type { ActionType, NavigationTarget } from '#layers/base/shared/types/global.types'
import type { IconSize, FontSize } from '#layers/base/shared/types/style.types'

/** Which side of the label an action's icon sits on. */
export type ActionIconPosition = 'left' | 'right'

interface BaseActionProps {
    type?: ActionType
    /** Name of an icon from the icons module, rendered next to the slot content. */
    icon?: IconName
    /** Side of the slot content the icon is placed on. Defaults to 'left'. */
    iconPosition?: ActionIconPosition
    /** Font size token for the action, e.g. 'h3' or 'p1'. Without it, the size is inherited. */
    fontSize?: FontSize
    /** Font size token for the icon, e.g. 'h3' or 'p1'. Without it, the icon matches the text size. */
    iconSize?: IconSize
    /**
     * Background colour: a theme colour (e.g. 'surface-sunken', 'primary-subtle') or a hex string.
     * Sets the action type's --action--<type>-background property, so the type's hover styles still apply.
     */
    background?: Colour
    /**
     * Text colour: a theme colour (e.g. 'primary', 'text-muted') or a hex string.
     * Sets the action type's --action--<type>-color property. Types with their own hover or
     * active text colour still switch to it on hover or press; use hoverColour to override hover.
     */
    colour?: Colour
    /**
     * Text colour on hover: a theme colour or a hex string.
     * Sets the action type's --action--<type>-hover-color property.
     */
    hoverColour?: Colour
    /** Text for the native title attribute */
    tooltip?: string
}

/**
 * A link. Navigation is the whole behaviour, so click handlers (`action` or `@click`) are not
 * allowed.
 */
interface HrefActionProps extends BaseActionProps {
    /** Where the link goes: a path or URL string, or a route object such as `{ name: 'Blog', query }`. */
    href: RouteLocationRaw
    target?: NavigationTarget
    external?: boolean
    action?: never
    onClick?: never
}

/** Click handler for a button action, passed as `:action` or `@click`. */
export type ActionHandler = (event: MouseEvent) => void

/** Props a button never takes, as they only apply to links. */
interface NoHrefProps {
    href?: never
    target?: never
    external?: never
}

/** A button with its handler passed as a prop, e.g. `:action="save"`. */
interface ActionButtonProps extends BaseActionProps, NoHrefProps {
    /** Called when the button is clicked. */
    action: ActionHandler
    onClick?: never
}

/**
 * A button with its handler passed as a listener, e.g. `@click="save"`. Vue maps `@click` to the
 * `onClick` prop, which is what lets the types tell it apart from `action` and `href`.
 */
interface ClickButtonProps extends BaseActionProps, NoHrefProps {
    action?: never
    /** Called when the button is clicked. Set with `@click`. */
    onClick: ActionHandler
}

/**
 * BaseAction props: either `href` (renders a link), or exactly one of `action` / `@click`
 * (renders a button). Mixing them is a type error.
 */
export type ActionProps = HrefActionProps | ActionButtonProps | ClickButtonProps
