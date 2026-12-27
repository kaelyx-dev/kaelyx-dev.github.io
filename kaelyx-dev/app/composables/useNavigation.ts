import type { RouteRecordNormalized } from 'vue-router'
import type { NavigationTarget } from '~~/layers/000.layer.base/shared/types/global.types'
import type { NavigationLocation, NavigationNode, NavigationOpensOn, NavigationSource } from '~~/shared/types/page-meta.types'
import { buildNavigationTree, NAVIGATION_LOCATIONS, NAVIGATION_OPENS_ON } from '~~/shared/utils/navigation'

/** Raw shape of a `navigation.entry.<name>` block from config. Every value arrives as a string. */
interface ConfigNavigationEntry extends Partial<Record<NavigationLocation, string>> {
    name?: string
    path?: string
    order?: string
    parent?: string
    target?: string
    external?: string
}

/** Config values are always strings. Returns undefined when unset, so a child can follow its parent. */
const toFlag = (value?: string): boolean | undefined => {
    const flag = value?.trim().toLowerCase()
    return flag === 'true' ? true : flag === 'false' ? false : undefined
}

const toVisible = (entry: ConfigNavigationEntry): NavigationSource['visible'] =>
    Object.fromEntries(Object.keys(NAVIGATION_LOCATIONS).map(location => [location, toFlag(entry[location as NavigationLocation])]))

const warn = (message: string) => {
    if (import.meta.dev) console.warn(`[navigation] ${message}`)
}

export const useNavigation = () => {

    /**
     * Returns the flat navigation sources defined in config (`navigation.entry.*`).
     *
     * @param location Only return entries explicitly flagged for this location. Omit to return every entry.
     */
    const getConfigNavigationEntries = (location?: NavigationLocation): NavigationSource[] => {
        const entries = useKv().getFromPath<Record<string, ConfigNavigationEntry>>('navigation.entry')
        return Object.entries(entries ?? {})
            .map(([key, value]): NavigationSource => {
                const order = Number(value.order)
                return {
                    id: key,
                    name: value.name ?? key,
                    path: value.path || undefined,
                    order: value.order && Number.isFinite(order) ? order : undefined,
                    parent: value.parent,
                    target: (value.target as NavigationTarget | undefined) ?? '_self',
                    external: toFlag(value.external),
                    visible: toVisible(value),
                }
            })
            .filter(source => !location || source.visible[location])
    }

    const _toSource = (route: RouteRecordNormalized): NavigationSource => {
        const { visible, label, ...meta } = route.meta.NavigationMeta ?? {}
        const id = typeof route.name === 'string' ? route.name : route.path
        return { ...meta, id, name: label ?? id, path: route.path, visible: visible ?? {} }
    }

    // Routes first, so a route wins over a config entry with the same ID
    const sources: NavigationSource[] = [
        ...useRouter().getRoutes().filter(route => route.meta.NavigationMeta).map(_toSource),
        ...getConfigNavigationEntries(),
    ]

    /** Returns the navigation tree for a location. */
    const getRoutes = (location: NavigationLocation): NavigationNode[] => buildNavigationTree(sources, location, warn)

    /** How sub-menus open, from `navigation.behaviour.children.open`. Defaults to click. */
    const getOpensOn = (): NavigationOpensOn => {
        const value = useKv().get('navigation.behaviour.children.open')?.trim().toLowerCase()
        if (!value) return 'click'
        if (Object.hasOwn(NAVIGATION_OPENS_ON, value)) return value as NavigationOpensOn
        warn(`navigation.behaviour.children.open must be one of ${Object.keys(NAVIGATION_OPENS_ON).join(', ')}, got "${value}". Using click`)
        return 'click'
    }

    const getChildren = (parentId?: string): NavigationNode[] => {
        if(!parentId) parentId = getCurrentPage()?.id ?? '';
        if(!parentId) return []
        return sources.filter(source => source.parent === parentId) .map(source => ({
            ...source,
            children: getChildren(source.id),
        }))
    }
    const getCurrentPage = (): NavigationSource | undefined => {
        const route = useRoute()
        const id = typeof route.name === 'string' ? route.name : route.path
        return sources.find(source => source.id === id)
    }

    const getParent = (currentPage?: NavigationSource) => {
        if (!currentPage) currentPage = getCurrentPage()
        if (!currentPage) return undefined
        return sources.find(source => source.id === currentPage.parent)
    }

    const getParentPath = (currentPage?: NavigationSource) => {
        const parent = getParent(currentPage)
        return parent?.path ?? ''
    }

    return {
        getOpensOn,
        getHeaderRoutes: (): NavigationNode[] => getRoutes('header'),
        getFooterRoutes: (): NavigationNode[] => getRoutes('footer'),
        getRoutes,
        getConfigNavigationEntries,
        getChildren,
        getCurrentPage,
        getParentPath,
        getParent
    }
}

export default useNavigation
