import 'nuxt/app'
import 'vue-router'
import type { ActionType } from './global.types'
import type { IconName } from '#icons'

export type NavigationTarget = '_blank' | '_self' | '_parent' | '_top'

export interface NavigationMeta {
    order?: number
    label?: string
    type?: ActionType
    icon?: IconName

    parent?: string
    visible?: {
        header?: boolean
        footer?: boolean
    }
}

export type NavigationLocation = keyof NonNullable<NavigationMeta['visible']>
export type NavigationOpensOn = 'hover' | 'click' | 'both'

export interface NavigationSource extends Omit<NavigationMeta, 'visible'> {
    id: string
    name: string
    path?: string
    target?: NavigationTarget
    external?: boolean
    visible: Partial<Record<NavigationLocation, boolean>>
}

/** A navigation node as rendered for one location, with its children. */
export interface NavigationNode extends Omit<NavigationSource, 'visible'> {
    children: NavigationNode[]
}

declare module 'nuxt/app' {
    interface PageMeta {
        NavigationMeta?: NavigationMeta
    }
}

declare module 'vue-router' {
    interface RouteMeta {
        NavigationMeta?: NavigationMeta
    }
}

export {}
