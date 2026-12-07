import type { RouteRecordNormalized } from "vue-router"
import type { NavigationMeta, NavigationNode, NavigationTarget } from '~~/shared/types/page-meta.types'
import { omit } from '@kaelyx/ts-kit/object/omit'

/** Raw shape of a `navigation.entry.<name>` block from config. Every value arrives as a string. */
interface ConfigNavigationEntry extends Partial<Record<keyof NavigationMeta['visible'], string>> {
    name?: string
    path?: string
    order?: string
    target?: string
    external?: string
}

export const useNavigation = () => {

    const MAX_ORDER = Number.POSITIVE_INFINITY

    const routes = useRouter().getRoutes()

    /** Config values are always strings, so booleans must be parsed explicitly. */
    const _isTrue = (value?: string): boolean => value?.trim().toLowerCase() === 'true'

    /**
     * Returns navigation entries defined in config (`navigation.entry.*`).
     *
     * @param location Only return entries flagged for this location. Omit to return every entry.
     */
    const getConfigNavigationEntries = (location?: keyof NavigationMeta['visible']): NavigationNode[] => {
        const entries = useKv().getFromPath<Record<string, ConfigNavigationEntry>>('navigation.entry')
        return Object.entries(entries ?? {})
            .filter(([, value]) => !location || _isTrue(value[location]))
            .map(([key, value]) => {
                const order = Number(value.order)
                return {
                    name: value.name ?? key,
                    path: value.path ?? '',
                    order: value.order && Number.isFinite(order) ? order : MAX_ORDER,
                    target: (value.target as NavigationTarget | undefined) ?? '_self',
                    external: _isTrue(value.external)
                }
            })
    }

    const _isVisible = (route: RouteRecordNormalized, location: keyof NavigationMeta['visible']): boolean => route.meta?.NavigationMeta?.visible[location] ?? false
    const _mapToNavigationNode = (route: RouteRecordNormalized): NavigationNode => ({
        ...omit(route.meta?.NavigationMeta, ['visible']),
        name: route.meta?.NavigationMeta?.label ?? route.name as string,
        path: route.path
    })
    const _sortByOrder = (a: NavigationNode, b: NavigationNode): number => (a.order ?? MAX_ORDER) - (b.order ?? MAX_ORDER)

    const _process = (routes: RouteRecordNormalized[], location: keyof NavigationMeta['visible']): NavigationNode[] => {
        return routes.filter(route => _isVisible(route, location))
                     .map(_mapToNavigationNode)
                     .concat(getConfigNavigationEntries(location))
                     .sort(_sortByOrder)
    }

    return {
        getHeaderRoutes: (): NavigationNode[] => _process(routes, 'header'),
        getFooterRoutes: (): NavigationNode[] => _process(routes, 'footer'),
        getDevRoutes: (): NavigationNode[] => _process(routes, 'dev'),
        getRoutes: (name: keyof NavigationMeta['visible']): NavigationNode[] => _process(routes, name),
        getConfigNavigationEntries
    }
}

export default useNavigation