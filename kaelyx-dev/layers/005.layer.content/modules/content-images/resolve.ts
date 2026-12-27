import { readdir } from 'node:fs/promises'
import { basename, dirname, extname, join } from 'pathe'

/** File types the image shortcode can find without being given an extension. */
export const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.svg']

/** Tag of a parsed image shortcode, set by remark-image.mjs. */
export const IMAGE_TAG = 'content-image'

/** A minimark node: plain text, or [tag, props, ...children]. */
export type MinimarkNode = string | [tag: string, props: Record<string, unknown>, ...children: MinimarkNode[]]

export type ImageResult = { ok: true, src: string } | { ok: false, src: string, error: string }

const isImage = (file: string) => IMAGE_EXTENSIONS.includes(extname(file).toLowerCase())

/** True for `https://...`, `//cdn...` and `data:...`, which are used as written. */
export const isExternal = (src: string): boolean => /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(src)

/**
 * Finds the file an image shortcode refers to and returns its public URL.
 *
 * - `prompt` or `prompt.png`: looks in `public/images/<stem>/`.
 * - `/images/shared/logo`: a leading slash means the path starts at `public/`.
 * - `https://...`: returned unchanged.
 *
 * The extension is optional unless several files share the name.
 *
 * @param src The `src` written in the Markdown.
 * @param stem Path of the Markdown file within `content/`, without its extension, e.g. `blog/my-post`.
 * @param publicDir Absolute path of the `public/` folder.
 */
export async function resolveImage(src: string, stem: string, publicDir: string): Promise<ImageResult> {
    if (isExternal(src)) return { ok: true, src }

    const path = src.startsWith('/') ? src : `/images/${stem}/${src}`
    const fail = (error: string): ImageResult => ({ ok: false, src: path, error })

    if (!src.trim() || src.endsWith('/')) return fail('src must name an image')
    if (src.split(/[\\/]/).includes('..')) return fail(`"${src}" must not contain ".."`)

    const folder = dirname(path)
    const name = basename(path)
    const files = (await readdir(join(publicDir, folder)).catch((): string[] => [])).filter(isImage).sort()

    // Compared with the folder listing, so case must match here as it does on the live server
    const matches = isImage(name)
        ? files.filter(file => file === name)
        : files.filter(file => basename(file, extname(file)) === name)

    if (!matches.length) return fail(`no image found at public${path}`)
    if (matches.length > 1) return fail(`"${src}" matches ${matches.join(' and ')}, so add the extension`)
    return { ok: true, src: join(folder, matches[0]!) }
}

/** Returns the props of every image shortcode in a parsed Markdown body, at any depth. */
export const findImages = (nodes: MinimarkNode[] = []): Record<string, unknown>[] =>
    nodes.flatMap((node) => {
        if (typeof node === 'string') return []
        const [tag, props, ...children] = node
        return [...(tag === IMAGE_TAG ? [props] : []), ...findImages(children)]
    })
