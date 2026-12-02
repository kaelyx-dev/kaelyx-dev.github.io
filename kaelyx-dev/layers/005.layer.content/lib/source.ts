import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'pathe'

/**
 * Absolute path to the project-root `content/` folder.
 *
 * Nuxt Content scans each layer's collections relative to that layer's own folder, and resolves `~~`
 * to the layer too, so an absolute path is the only way for layers to read the shared root folder.
 * Resolved from this file: `layers/005.layer.content/lib/` -> `content/`.
 */
export const ROOT_CONTENT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../../content')

/**
 * Builds a collection source that reads from the project-root `content/` folder.
 * For use in `content.config.ts` files only; this runs in Node, not in the app.
 *
 * @param include Glob relative to `content/`, e.g. `blog/**\/*.md`.
 * @example defineCollection({ type: 'page', source: rootSource('blog/**\/*.md') })
 */
export const rootSource = (include: string) => ({ include, cwd: ROOT_CONTENT_DIR })
