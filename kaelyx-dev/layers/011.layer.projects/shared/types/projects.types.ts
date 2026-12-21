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