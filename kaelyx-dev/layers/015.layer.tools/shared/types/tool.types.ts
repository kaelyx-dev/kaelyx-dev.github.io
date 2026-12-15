import 'nuxt/app'
import 'vue-router'
import type { Component } from 'vue'
import type { IconName } from '#icons'
import type { NavigationMeta } from '../../../../shared/types/page-meta.types'


export interface ToolMeta {
    name: string
    description: string
    keywords?: string[]
    icon?: IconName
    order?: number
    draft?: boolean

    navigation?: boolean | NavigationMeta
}

export interface ToolComponentMeta extends ToolMeta {
    slug?: string
}

export type ToolComponentLoader = () => Promise<Component | { default: Component }>

export interface ToolDefinition {
    meta: ToolMeta
    component: ToolComponentLoader
}

export interface Tool extends Omit<ToolMeta, 'keywords' | 'draft' | 'navigation'> {
    slug: string
    routeName: string
    path: string
    keywords: string[]
    draft: boolean
    navigation?: NavigationMeta
    component: ToolComponentLoader
}

declare module 'nuxt/app' {
    interface PageMeta {
        toolSlug?: string
    }
}

declare module 'vue-router' {
    interface RouteMeta {
        toolSlug?: string
    }
}

export {}
