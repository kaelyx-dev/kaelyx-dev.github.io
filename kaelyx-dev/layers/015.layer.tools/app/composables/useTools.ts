import type { RouteLocationRaw } from 'vue-router'
import type { Tool, ToolDefinition } from '#layers/tools/shared/types/tool.types'
import { toolDefinitions, type ToolSlug } from '#tools'
import { TOOLS_ROUTE_NAME, toToolNavigation, toToolPath, toToolRouteName } from '#layers/tools/shared/utils/tools'

export interface ToolLookupOptions {
    includeDrafts?: boolean
}

const toTool = (slug: string, { meta, component }: ToolDefinition): Tool => {
    const { keywords, draft, navigation: _navigation, ...rest } = meta
    return {
        ...rest,
        slug,
        routeName: toToolRouteName(slug),
        path: toToolPath(slug),
        keywords: keywords ?? [],
        draft: draft ?? false,
        navigation: toToolNavigation(meta),
        component,
    }
}

const byOrderThenName = (a: Tool, b: Tool): number => {
    const left = a.order ?? Number.POSITIVE_INFINITY
    const right = b.order ?? Number.POSITIVE_INFINITY
    if (left !== right) return left < right ? -1 : 1
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
}

const ALL_TOOLS: readonly Tool[] = Object.entries(toolDefinitions)
    .map(([slug, definition]) => toTool(slug, definition))
    .sort(byOrderThenName)

export const useTools = () => {

    const showDrafts = (options?: ToolLookupOptions): boolean => options?.includeDrafts ?? import.meta.dev

    const list = (options?: ToolLookupOptions): Tool[] => {
        const drafts = showDrafts(options)
        return ALL_TOOLS.filter(tool => drafts || !tool.draft)
    }

    const get = (slug: string, options?: ToolLookupOptions): Tool | undefined => {
        const tool = ALL_TOOLS.find(item => item.slug === slug)
        return tool && (showDrafts(options) || !tool.draft) ? tool : undefined
    }

    const getToolsRoot = (): RouteLocationRaw => ({ name: TOOLS_ROUTE_NAME })

    const getToolRoute = (slug: ToolSlug): RouteLocationRaw => ({ name: toToolRouteName(slug) })

    return {
        list,
        get,
        getToolsRoot,
        getToolRoute,
        TOOLS_ROUTE_NAME,
    }
}

export default useTools
