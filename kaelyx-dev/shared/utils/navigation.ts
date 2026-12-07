import type { NavigationLocation, NavigationNode, NavigationOpensOn, NavigationSource } from '../types/page-meta.types'

/** Every navigation location. A Record, so TypeScript fails here if a location is added to the type only. */
export const NAVIGATION_LOCATIONS: Readonly<Record<NavigationLocation, true>> = { header: true, footer: true, dev: true }

/** Every value of NavigationOpensOn. A Record, so TypeScript fails here if a value is added to the type only. */
export const NAVIGATION_OPENS_ON: Readonly<Record<NavigationOpensOn, true>> = { hover: true, click: true, both: true }

const byOrder = (a: NavigationNode, b: NavigationNode): number => {
    const left = a.order ?? Number.POSITIVE_INFINITY
    const right = b.order ?? Number.POSITIVE_INFINITY
    return left === right ? 0 : left < right ? -1 : 1
}

const sortTree = (nodes: NavigationNode[]): NavigationNode[] => {
    nodes.sort(byOrder)
    for (const node of nodes) sortTree(node.children)
    return nodes
}

/**
 * Builds the navigation tree for one location from flat sources.
 *
 * A source is shown when its own flag for the location is true, or when it has no flag and its parent is
 * shown. An explicit false hides it, and so every child that has no flag of its own. A shown source goes
 * under its parent when the parent is shown too, otherwise it is top-level. Every level is sorted by
 * `order`, with unordered nodes last.
 *
 * Problems do not throw, so one bad entry cannot break the site. They are reported to `onWarn`:
 * - a duplicate ID keeps the first source,
 * - sources in a parent loop are dropped,
 * - a source whose parent does not exist is treated as top-level.
 *
 * @param sources Flat sources. Put routes first so a route wins over a config entry with the same ID.
 * @param location The location to build the tree for.
 * @param onWarn Called with a message for each problem found.
 */
export const buildNavigationTree = (
    sources: NavigationSource[],
    location: NavigationLocation,
    onWarn?: (message: string) => void,
): NavigationNode[] => {
    const byId = new Map<string, NavigationSource>()
    for (const source of sources) {
        if (byId.has(source.id)) {
            onWarn?.(`Duplicate navigation ID "${source.id}", keeping the first one`)
            continue
        }
        byId.set(source.id, source)
    }

    // Drop every source that can reach itself through its parents
    const looped = [...byId.values()].filter(source => {
        const seen = new Set<string>()
        let current = source.parent ? byId.get(source.parent) : undefined
        while (current && !seen.has(current.id)) {
            if (current.id === source.id) return true
            seen.add(current.id)
            current = current.parent ? byId.get(current.parent) : undefined
        }
        return false
    })
    for (const source of looped) {
        onWarn?.(`Navigation node "${source.id}" is in a parent loop and was dropped`)
        byId.delete(source.id)
    }

    const parentOf = (source: NavigationSource): NavigationSource | undefined => {
        if (!source.parent) return undefined
        const parent = byId.get(source.parent)
        if (!parent) onWarn?.(`Navigation node "${source.id}" has parent "${source.parent}", which does not exist`)
        return parent
    }

    // There are no loops left, so this always reaches a top-level source
    const shown = new Map<string, boolean>()
    const isShown = (source: NavigationSource): boolean => {
        const cached = shown.get(source.id)
        if (cached !== undefined) return cached

        const parent = parentOf(source)
        const result = source.visible[location] ?? (parent ? isShown(parent) : false)
        shown.set(source.id, result)
        return result
    }

    const nodes = new Map<string, NavigationNode>()
    for (const source of byId.values()) {
        if (!isShown(source)) continue
        const { visible: _visible, ...node } = source
        nodes.set(source.id, { ...node, children: [] })
    }

    const roots: NavigationNode[] = []
    for (const node of nodes.values()) {
        const parent = node.parent ? nodes.get(node.parent) : undefined
        ;(parent ? parent.children : roots).push(node)
    }

    return sortTree(roots)
}
