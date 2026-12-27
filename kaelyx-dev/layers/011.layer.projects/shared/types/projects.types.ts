import type { Collections } from '@nuxt/content'

export interface Project {
    name: string
    description?: string
    image?: string
    tags: string[]
    promoted: boolean
    additional_info?: ProjectAdditionalInfo
}

export interface ProjectAdditionalInfo {
    live_link?: string
    repository?: string
    documentation?: string
    license?: string
    npm?: string
}

/** A project as returned by the useProjects list functions, without its body. */
export type ProjectListItem = Pick<Collections['projects'], 'name' | 'path' | 'description' | 'tags'>

export interface ProjectLookupOptions {
    /** Most projects to return. All of them when not set. */
    count?: number
}
