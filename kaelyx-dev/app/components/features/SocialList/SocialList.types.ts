export interface SocialListItem {
    label: string
    icon?: string
    url: string
}

export interface SocialListProps {
    items?: SocialListItem[]
    display?: {
        showIcons?: boolean
        showLabels?: boolean
    }
    target?: NavigationTarget
}