import { defineNuxtConfig } from 'nuxt/config'
import path from 'node:path'
import type { DevBuildInfo } from './shared/types/dev-info.types'

export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      devInfo: {
        modules: [],
        localModules: [],
        layers: [],
        devLayers: [],
      } as DevBuildInfo,
    },
  },

  modules: [
    (_options, nuxt) => {
      nuxt.hook('modules:done', () => {
        const rootDir = nuxt.options.rootDir
        const toRelative = (dir: string) => path.relative(rootDir, dir).replace(/\\/g, '/') || '.'

        const layerDirs = nuxt.options._layers.map(layer => toRelative(layer.config.rootDir ?? layer.cwd))

        // Package modules record their package name as the entry path, and Nuxt's built-in modules
        // have none. Modules loaded from project source files record an absolute file path.
        const isLocal = (entryPath?: string): entryPath is string =>
          !!entryPath && path.isAbsolute(entryPath) && !/[\\/]node_modules[\\/]/.test(entryPath)

        // Modules with no meta name (such as the inline module below) are left out.
        const named = nuxt.options._installedModules.filter(m => !!m.meta?.name)

        const info: DevBuildInfo = {
          modules: named
            .filter(m => !isLocal(m.entryPath))
            .map(m => m.meta.name!),
          localModules: named
            .filter(m => isLocal(m.entryPath))
            .map(m => ({ name: m.meta.name!, path: toRelative(m.entryPath!) })),
          layers: layerDirs.filter(dir => !dir.startsWith('layers_dev/')),
          devLayers: layerDirs.filter(dir => dir.startsWith('layers_dev/')),
        }

        nuxt.options.runtimeConfig.public.devInfo = info
      })
    },
  ],
})
