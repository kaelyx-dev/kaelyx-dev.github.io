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
    /** Text for the native title attribute */
    tooltip?: string
}

interface HrefActionProps extends BaseActionProps {
    action?: never
    href: string
    target?: NavigationTarget
    component?: never
    external?: boolean
}

interface ButtonActionProps extends BaseActionProps {
    href?: never
    action: () => void
}

export type ActionProps = HrefActionProps | ButtonActionProps
