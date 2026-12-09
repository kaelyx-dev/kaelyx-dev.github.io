import type { IconName } from '#icons'
import type { ActionType, NavigationTarget } from '#layers/base/shared/types/global.types'

/** Which side of the label an action's icon sits on. */
export type ActionIconPosition = 'left' | 'right'

interface BaseActionProps {
    type?: ActionType
    /** Name of an icon from the icons module, rendered next to the slot content. */
    icon?: IconName
    /** Side of the slot content the icon is placed on. Defaults to 'left'. */
    iconPosition?: ActionIconPosition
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
