import { createResolver, defineNuxtModule, useLogger } from '@nuxt/kit'
import type { MinimarkNode } from '../content-images/resolve'
import { collectSources, hasId, SOURCE_LIST_TAG } from './collect'

type MarkdownOptions = { remarkPlugins?: Record<string, unknown>, sourcesVersion?: string }
type ParsedBody = { value?: MinimarkNode[], toc?: { links?: { id: string, depth: number, text: string }[] } }

/** Raise this when the output changes, so dev does not reuse pages parsed by an older version. */
const VERSION = '1'
const HEADING = 'Sources'

/**
 * Numbers the source shortcodes in each page while the Markdown is parsed, and adds a list of sources to the end.
 * Problems are only logged, so they never stop a build.
 */
export default defineNuxtModule({
    meta: { name: 'content-sources' },
    setup(_options, nuxt) {
        const { resolve } = createResolver(import.meta.url)
        const logger = useLogger('content-sources')

        const options = nuxt.options as unknown as { content?: { build?: { markdown?: MarkdownOptions } } }
        options.content ??= {}
        options.content.build ??= {}
        const markdown = options.content.build.markdown
        options.content.build.markdown = {
            ...markdown,
            // Nuxt Content skips files it has already parsed. The time makes every build log its warnings.
            sourcesVersion: nuxt.options.dev ? VERSION : String(Date.now()),
            // Nuxt Content imports each plugin by its key, so the key has to be the file path
            remarkPlugins: { ...markdown?.remarkPlugins, [resolve('./remark-source.mjs')]: {} },
        }

        // Runs after the blog layer's word count, so the list does not add to the read time
        nuxt.hook('content:file:afterParse', ({ content }) => {
            const body = content.body as ParsedBody | undefined
            if (!Array.isArray(body?.value)) return

            const sources = content.sources ?? (content.meta as { sources?: unknown } | undefined)?.sources
            const { nodes, entries, warnings } = collectSources(body.value, sources, { showMissing: nuxt.options.dev })
            for (const warning of warnings) logger.warn(`${content.stem ?? content.id}: ${warning}`)

            body.value = nodes
            if (!entries.length) return

            const id = hasId(nodes, 'sources') ? 'cited-sources' : 'sources'
            body.value.push(['h2', { id }, HEADING], [SOURCE_LIST_TAG, { entries }])
            body.toc?.links?.push({ id, depth: 2, text: HEADING })
        })
    },
})
