import { createResolver, defineNuxtModule, useLogger } from '@nuxt/kit'
import { readdir } from 'node:fs/promises'
import { join } from 'pathe'
import { findImages, resolveImage, type MinimarkNode } from './resolve'

type MarkdownOptions = { remarkPlugins?: Record<string, unknown>, imagesVersion?: string }

/**
 * Turns the short `src` of each image shortcode into a full path while the Markdown is parsed.
 * Missing images stop a build, but in dev they are only logged.
 */
export default defineNuxtModule({
    meta: { name: 'content-images' },
    async setup(_options, nuxt) {
        const { resolve } = createResolver(import.meta.url)
        const logger = useLogger('content-images')
        const publicDir = nuxt.options.dir.public
        const problems: string[] = []

        // Nuxt Content only parses a file again when its text or these options change. Adding the image
        // list refreshes the paths when images change; the time makes every build check every image.
        const version = nuxt.options.dev
            ? (await readdir(join(publicDir, 'images'), { recursive: true }).catch((): string[] => [])).sort().join('|')
            : String(Date.now())
        const options = nuxt.options as unknown as { content?: { build?: { markdown?: MarkdownOptions } } }
        options.content ??= {}
        options.content.build ??= {}
        const markdown = options.content.build.markdown
        options.content.build.markdown = {
            ...markdown,
            imagesVersion: version,
            // Nuxt Content imports each plugin by its key, so the key has to be the file path
            remarkPlugins: { ...markdown?.remarkPlugins, [resolve('./remark-image.mjs')]: {} },
        }

        nuxt.hook('content:file:afterParse', async ({ content }) => {
            const stem = String(content.stem ?? '')
            for (const props of findImages((content.body as { value?: MinimarkNode[] } | undefined)?.value)) {
                const image = await resolveImage(String(props.src ?? ''), stem, publicDir)
                props.src = image.src
                if (props.alt === undefined) logger.warn(`${stem}: ${image.src} has no alt text. Use alt="" if it is decorative.`)
                if (image.ok) continue

                problems.push(`${stem}: ${image.error}`)
                if (nuxt.options.dev) logger.error(`${stem}: ${image.error}. Add it, then restart or edit the post.`)
            }
        })

        // Nuxt Content drops a file whose hook throws, so wait until all are parsed before failing
        nuxt.hook('build:before', () => {
            if (nuxt.options.dev || !problems.length) return
            throw new Error(`[content-images] ${problems.length} image(s) could not be used:\n${problems.join('\n')}`)
        })
    },
})
