import 'nuxt/app'
import 'vue-router'
import type { ActionType, NavigationTarget, OpensOn } from '../../layers/000.layer.base/shared/types/global.types'
import type { IconName } from '#icons'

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
export type NavigationOpensOn = OpensOn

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
        title?: string
        description?: string
        NavigationMeta?: NavigationMeta
    }
}

declare module 'vue-router' {
    interface RouteMeta {
        title?: string
        description?: string
        NavigationMeta?: NavigationMeta
    }
}

export {}
