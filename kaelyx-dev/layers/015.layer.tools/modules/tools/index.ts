import { defineNuxtModule, addTemplate, extendPages, createResolver, getLayerDirectories, updateTemplates, useLogger } from '@nuxt/kit'
import { relative, resolve } from 'pathe'
import { withDefaults } from '@kaelyx/ts-kit/object'
import { mergeLayerTools, renderToolsTemplate, scanToolsDir, toToolPages, withoutDraftComponents, type FoundTool } from './scan'

export interface ToolsOptions {
    /** Relative to each layer's app folder. Defaults to `tools`. */
    dir?: string
}

declare module '@nuxt/schema' {
    interface NuxtConfig { tools?: ToolsOptions }
}

const DEFAULTS = { dir: 'tools' } satisfies Required<ToolsOptions>

/** Finds the tools in every layer's app/tools, adds a route for each, and generates `#tools`. */
export default defineNuxtModule<ToolsOptions>({
    meta: { name: 'tools', configKey: 'tools' },
    defaults: DEFAULTS,
    async setup(_options, nuxt) {
        const { resolve: r } = createResolver(import.meta.url)
        const logger = useLogger('tools')
        const rel = (path: string) => relative(nuxt.options.rootDir, path)

        const pageFile = r('../../app/components/tool/Page/Page.vue')
        const typesFile = r('../../shared/types/tool.types')

        // _layers[0] is the root project, so walk from the deepest layer up and let the root win
        const layerDirs = getLayerDirectories(nuxt)
        const dirs = [...nuxt.options._layers.entries()].reverse().map(([index, layer]) => {
            const { dir } = withDefaults(layer.config.tools as ToolsOptions | undefined, DEFAULTS)
            return resolve(layerDirs[index]!.app, dir)
        })

        // Broken tools stop a build, but in dev they are only logged and left out
        const scan = async (): Promise<FoundTool[]> => {
            const layers: FoundTool[][] = []
            const problems: string[] = []
            for (const dir of dirs) {
                const { tools: found, skipped, invalid } = await scanToolsDir(dir)
                for (const message of skipped) logger.warn(`Skipping in ${rel(dir)}: ${message}`)
                problems.push(...invalid.map(message => `In ${rel(dir)}: ${message}`))
                if (found.length) logger.info(`${found.length} tool(s) in ${rel(dir)}: ${found.map(tool => tool.slug).join(', ')}`)
                layers.push(found)
            }
            if (problems.length) {
                if (!nuxt.options.dev) throw new Error(`[tools] ${problems.length} tool(s) are broken:\n${problems.join('\n')}`)
                for (const message of problems) logger.error(message)
            }

            const merged = mergeLayerTools(layers)
            for (const { slug, file, replaces } of merged.replaced) {
                logger.info(`Tool "${slug}" from ${rel(file)} replaces ${rel(replaces)}`)
            }
            return nuxt.options.dev ? merged.tools : withoutDraftComponents(merged.tools)
        }

        let tools = await scan()

        // A real .ts file, so ToolSlug is typed
        const registry = addTemplate({
            filename: 'tools.ts',
            write: true,
            getContents: () => renderToolsTemplate(tools, typesFile),
        })
        nuxt.options.alias['#tools'] = registry.dst

        // Static routes, so `nuxt generate` writes a page for each tool
        extendPages((pages) => {
            for (const page of toToolPages(tools)) {
                if (pages.some(existing => existing.path === page.path)) {
                    logger.warn(`A page already uses ${page.path}, so tool "${page.meta.toolSlug}" has no page of its own`)
                    continue
                }
                pages.push({ ...page, file: pageFile })
            }
        })

        if (nuxt.options.dev) {
            // Route changes need a restart; other meta changes only rewrite #tools
            const routesOf = (list: FoundTool[]) => JSON.stringify(toToolPages(list))
            const registryOf = (list: FoundTool[]) => renderToolsTemplate(list, typesFile)
            const isToolFile = (path: string) => /\.(?:vue|m?ts|m?js)$/i.test(path)
            let queue = Promise.resolve()
            let restarting = false

            nuxt.hook('builder:watch', (event, relativePath) => {
                if (restarting) return
                const path = resolve(nuxt.options.srcDir, relativePath)
                if (!dirs.some(dir => path.startsWith(`${dir}/`))) return
                // Only .vue contents are read at build time
                if (event === 'change' && !path.toLowerCase().endsWith('.vue')) return
                if ((event === 'add' || event === 'unlink') && !isToolFile(path)) return

                queue = queue
                    .then(async () => {
                        if (restarting) return
                        const next = await scan()
                        if (routesOf(next) !== routesOf(tools)) {
                            restarting = true
                            logger.info(`${event} ${rel(path)} changed the tool routes, restarting Nuxt`)
                            await nuxt.callHook('restart')
                            return
                        }
                        if (registryOf(next) === registryOf(tools)) return
                        tools = next
                        logger.info(`${event} ${rel(path)} changed the tool meta, updating #tools`)
                        await updateTemplates({ filter: template => template.filename === 'tools.ts' })
                    })
                    .catch(error => logger.error(error))
            })
        }
    },
})
