import type { ActionType, NavigationTarget } from '../../../../shared/types/global.types'

interface BaseActionProps {
    type?: ActionType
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