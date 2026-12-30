import { useNuxt } from '@nuxt/kit'
import { resolve } from 'pathe'

/**
 * Builds a collection source that reads from the root project's `content/` folder.
 * For use in `content.config.ts` files only; this runs in Node, not in the app.
 *
 * Nuxt Content resolves a layer's sources, including `~~`, against that layer's own folder. The root
 * folder is read from the running Nuxt instance instead, so this works wherever the layer is installed.
 *
 * @param include Glob relative to `content/`, e.g. `blog/**\/*.md`.
 * @example defineCollection({ type: 'page', source: rootSource('blog/**\/*.md') })
 */
export const rootSource = (include: string) => ({
    include,
    cwd: resolve(useNuxt().options.rootDir, 'content'),
})
