import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { basename, resolve } from 'pathe'
import { convertCase } from '@kaelyx/ts-kit/string'
import { isToolSlug, toToolNavigation, toToolPath, toToolRouteName } from '../../shared/utils/tools'
import { readToolSfcMeta, type ExtractedToolMeta } from './extract'

/** defineTool() entry files, in priority order. */
export const TOOL_ENTRY_FILES = ['index.ts', 'index.mts', 'index.js', 'index.mjs'] as const

/** defineToolMeta() entry file in a tool folder. */
export const TOOL_COMPONENT_FILE = 'index.vue'

/** A tool on disk: a defineTool() file (meta known at run time) or a defineToolMeta() component (meta read at build). */
export type FoundTool =
    | { kind: 'definition', slug: string, file: string }
    | { kind: 'component', slug: string, file: string, meta: Omit<ExtractedToolMeta, 'slug'> }

export interface LayerScan {
    tools: FoundTool[]
    /** Folders that are not tools. Logged as warnings. */
    skipped: string[]
    /** Broken tools. Logged as errors in dev, fatal in a build. */
    invalid: string[]
}

export interface ReplacedTool {
    slug: string
    file: string
    replaces: string
}

/** NavigationMeta without the app-only types, which the module cannot load. */
export type ToolPageNavigation = Exclude<ExtractedToolMeta['navigation'], boolean | undefined>

export interface ToolPage {
    name: string
    path: string
    meta: { toolSlug: string, NavigationMeta?: ToolPageNavigation }
}

/** Names starting with `_` or `.` are not tools, e.g. `app/tools/_shared/`. */
export const isIgnoredToolEntry = (name: string): boolean => name.startsWith('_') || name.startsWith('.')

/** `CaseConverter.vue` and `case_converter` both give `case-converter`. Check the result with isToolSlug. */
export const toToolSlug = (name: string): string => convertCase(name.replace(/\.vue$/i, ''), { to: 'kebab' })

/** Name for messages: `folder/` for an index file, else the file name. */
export const toolLabel = (tool: Pick<FoundTool, 'file'>): string => {
    const file = basename(tool.file)
    return /^index\.[a-z]+$/i.test(file) ? `${basename(resolve(tool.file, '..'))}/` : file
}

/**
 * Reads a defineToolMeta() component. The slug is `meta.slug`, else taken from `name`.
 *
 * @param name The file name, or the folder name for an index.vue.
 */
const readComponentTool = async (file: string, name: string): Promise<{ tool?: FoundTool, error?: string }> => {
    const label = file.endsWith(`/${TOOL_COMPONENT_FILE}`) ? `${name}/${TOOL_COMPONENT_FILE}` : name
    const meta = readToolSfcMeta(await readFile(file, 'utf8'))
    if (!meta.ok) return { error: `${label} ${meta.error}` }

    const { slug: given, ...rest } = meta.value
    const slug = given ?? toToolSlug(name)
    if (!isToolSlug(slug)) {
        return { error: `${label} has the slug "${slug}", which is not valid. Use lowercase letters, digits and single hyphens` }
    }
    return { tool: { kind: 'component', slug, file, meta: rest } }
}

/**
 * Finds the tools in one layer: `Name.vue`, `name/index.ts` or `name/index.vue`. A folder with both
 * index files uses index.ts, so index.vue can be its component.
 *
 * @param dir Absolute path of the tools folder, e.g. `<layer>/app/tools`.
 */
export const scanToolsDir = async (dir: string): Promise<LayerScan> => {
    const entries = (await readdir(dir, { withFileTypes: true }).catch(() => []))
        .filter(entry => !isIgnoredToolEntry(entry.name))
        .sort((a, b) => a.name.localeCompare(b.name))

    const found: FoundTool[] = []
    const skipped: string[] = []
    const invalid: string[] = []

    const addComponent = async (file: string, name: string) => {
        const { tool, error } = await readComponentTool(file, name)
        if (tool) found.push(tool)
        if (error) invalid.push(error)
    }

    for (const entry of entries) {
        const path = resolve(dir, entry.name)

        if (entry.isFile()) {
            if (entry.name.toLowerCase().endsWith('.vue')) await addComponent(path, entry.name)
            continue
        }
        if (!entry.isDirectory()) continue

        const definition = TOOL_ENTRY_FILES.find(file => existsSync(resolve(path, file)))
        if (definition) {
            const slug = toToolSlug(entry.name)
            if (isToolSlug(slug)) found.push({ kind: 'definition', slug, file: resolve(path, definition) })
            else invalid.push(`${entry.name}/ gives the slug "${slug}", which is not valid. Use lowercase letters, digits and single hyphens`)
            continue
        }
        if (existsSync(resolve(path, TOOL_COMPONENT_FILE))) {
            await addComponent(resolve(path, TOOL_COMPONENT_FILE), entry.name)
            continue
        }
        skipped.push(`${entry.name}/ has no ${[...TOOL_ENTRY_FILES, TOOL_COMPONENT_FILE].join(' or ')}`)
    }

    // Same slug twice in one layer: neither is used
    const bySlug = Map.groupBy(found, tool => tool.slug)
    const tools: FoundTool[] = []
    for (const [slug, group] of bySlug) {
        if (group.length === 1) tools.push(group[0]!)
        else invalid.push(`${group.map(toolLabel).join(' and ')} ${group.length === 2 ? 'both' : 'all'} have the slug "${slug}"`)
    }

    return { tools: tools.sort((a, b) => a.slug.localeCompare(b.slug)), skipped, invalid }
}

/**
 * Merges the tools of several layers, sorted by slug. For the same slug, the later layer wins.
 *
 * @param layers The tools of each layer, lowest priority first.
 */
export const mergeLayerTools = (layers: readonly (readonly FoundTool[])[]): { tools: FoundTool[], replaced: ReplacedTool[] } => {
    const bySlug = new Map<string, FoundTool>()
    const replaced: ReplacedTool[] = []

    for (const layer of layers) {
        for (const tool of layer) {
            const previous = bySlug.get(tool.slug)
            if (previous) replaced.push({ slug: tool.slug, file: tool.file, replaces: previous.file })
            bySlug.set(tool.slug, tool)
        }
    }

    const tools = [...bySlug.values()].sort((a, b) => a.slug.localeCompare(b.slug))
    return { tools, replaced }
}

/** Drops draft components for production. defineTool() drafts are only known at run time, so they stay. */
export const withoutDraftComponents = (tools: readonly FoundTool[]): FoundTool[] =>
    tools.filter(tool => tool.kind !== 'component' || !tool.meta.draft)

/** Drops a .ts/.js extension, which TypeScript does not allow in an import by default. */
export const toImportPath = (file: string): string => file.replace(/\.(?:m?ts|m?js)$/, '')

/** One route per tool. Components get their NavigationMeta here; defineTool() tools get it from a plugin. */
export const toToolPages = (tools: readonly FoundTool[]): ToolPage[] => tools.map((tool) => {
    const navigation = tool.kind === 'component' ? toToolNavigation(tool.meta) : undefined
    return {
        name: toToolRouteName(tool.slug),
        path: toToolPath(tool.slug),
        meta: { toolSlug: tool.slug, ...(navigation && { NavigationMeta: navigation }) },
    }
})

/**
 * Writes the `#tools` module. defineTool() files are imported; component meta is inlined as data.
 * Components are always loaded lazily.
 *
 * @param typesPath Import path of the file that exports ToolDefinition.
 */
export const renderToolsTemplate = (tools: readonly FoundTool[], typesPath: string): string => {
    const imports: string[] = []
    const entries = tools.map((tool) => {
        const key = JSON.stringify(tool.slug)
        if (tool.kind === 'definition') {
            const name = `tool${imports.length}`
            imports.push(`import ${name} from ${JSON.stringify(toImportPath(tool.file))}`)
            return `  ${key}: ${name},`
        }
        const meta = JSON.stringify(tool.meta)
        return `  ${key}: { meta: ${meta} as ToolDefinition['meta'], component: () => import(${JSON.stringify(tool.file)}) },`
    })
    const slugs = tools.map(tool => JSON.stringify(tool.slug)).join(' | ') || 'never'

    return [
        '// Generated by layers/015.layer.tools/modules/tools',
        `import type { ToolDefinition } from ${JSON.stringify(typesPath)}`,
        ...imports,
        '',
        `export type ToolSlug = ${slugs}`,
        '',
        'export const toolDefinitions: Readonly<Record<ToolSlug, ToolDefinition>> = {',
        ...entries,
        '}',
        '',
    ].join('\n')
}
