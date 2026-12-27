export const TOOLS_ROUTE_NAME = 'Tools'
export const TOOLS_BASE_PATH = '/tools'
export const TOOL_ROUTE_PREFIX = 'tool-'
export const TOOL_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const isToolSlug = (value: string): boolean => TOOL_SLUG_PATTERN.test(value)
export const toToolRouteName = (slug: string): string => `${TOOL_ROUTE_PREFIX}${slug}`
export const toToolPath = (slug: string): string => `${TOOLS_BASE_PATH}/${slug}`

/** The navigation fields that get a default. Generic, so the tools module can use it without app types such as IconName. */
interface ToolNavigationFields {
    parent?: string
    label?: string
    icon?: unknown
    order?: number
}

/**
 * Applies the navigation defaults: parent Tools, and the tool's name, icon and order. Unset fields in
 * `navigation` keep the default. Returns undefined when the tool is not in the navigation.
 */
export const toToolNavigation = <N extends ToolNavigationFields>(
    meta: { name: string, icon?: N['icon'], order?: number, navigation?: boolean | N },
): N | undefined => {
    if (!meta.navigation) return undefined
    const given = meta.navigation === true
        ? {}
        : Object.fromEntries(Object.entries(meta.navigation).filter(([, value]) => value !== undefined))
    const defaults: ToolNavigationFields = { parent: TOOLS_ROUTE_NAME, label: meta.name }
    if (meta.icon !== undefined) defaults.icon = meta.icon
    if (meta.order !== undefined) defaults.order = meta.order
    return { ...defaults, ...given } as N
}
