import type { ToolDefinition } from '#layers/tools/shared/types/tool.types'

const warn = (message: string) => console.warn(`[tools] ${message}`)

/**
 * Defines a tool. Put it in `app/tools/<slug>/index.ts` of any layer and export the result as default:
 * the tools module then gives it a page at `/tools/<slug>` and adds it to useTools().
 *
 * @param definition The tool's meta and a loader for its component.
 * @returns The definition, unchanged. In development it is checked first, and problems are logged.
 *
 * @example
 * ```ts
 * // app/tools/case-converter/index.ts
 * export default defineTool({
 *   meta: {
 *     name: 'Case converter',
 *     description: 'Convert text between camelCase, snake_case, kebab-case and more.',
 *     navigation: true,
 *   },
 *   component: () => import('./CaseConverter.vue'),
 * })
 * ```
 */
export const defineTool = (definition: ToolDefinition): ToolDefinition => {
    if (import.meta.dev) {
        const { meta, component } = definition
        const label = meta?.name ? `"${meta.name}"` : 'A tool'
        if (!meta?.name?.trim()) warn(`${label} has no meta.name`)
        if (!meta?.description?.trim()) warn(`${label} has no meta.description`)
        if (meta && 'slug' in meta) warn(`${label} sets meta.slug, which is ignored. The slug is the tool's folder name`)
        if (typeof component !== 'function') warn(`${label} needs component to be a function, e.g. () => import('./MyTool.vue')`)
    }
    return definition
}

export default defineTool
