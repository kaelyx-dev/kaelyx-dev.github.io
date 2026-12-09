import { defineNuxtConfig } from 'nuxt/config'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import type { DevBuildInfo, DevGitInfo } from './shared/types/dev-info.types'

const readGitInfo = (cwd: string): DevGitInfo => {
  const git = (...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  try {
    return {
      branch: git('branch', '--show-current') || '(detached)',
      commit: git('rev-parse', '--short', 'HEAD'),
      dirty: git('status', '--porcelain') !== '',
    }
  } catch {
    return { branch: '', commit: '', dirty: false }
  }
}

const formatCompatibilityDate = (value: unknown): string => {
  if (!value) return ''
  if (typeof value === 'string') return value
  const entries = value as Record<string, string>
  if (Object.keys(entries).length === 1 && entries.default) return entries.default
  return Object.entries(entries).map(([key, date]) => `${key}: ${date}`).join(', ')
}

/**
 * Dev root layer: the /development page and the build info it reports on.
 *
 * Named `dev-root`, so its shared types import as `#layers/dev-root/shared/types/*`. The
 * `dev-` prefix keeps dev layer names clear of the site layers they shadow.
 */
export default defineNuxtConfig({
  $meta: { name: 'dev-root' },

  runtimeConfig: {
    public: {
      devInfo: {
        modules: [],
        localModules: [],
        layers: [],
        devLayers: [],
        versions: { nuxt: '', node: '' },
        compatibilityDate: '',
        git: { branch: '', commit: '', dirty: false },
      } as DevBuildInfo,
    },
  },

  modules: [
    (_options, nuxt) => {
      nuxt.hook('modules:done', () => {
        const rootDir = nuxt.options.rootDir
        const toRelative = (dir: string) => path.relative(rootDir, dir).replace(/\\/g, '/') || '(root)'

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
            .map(m => {
              const name = m.meta.name!
              const version = m.meta.version ?? (name.startsWith('nuxt:') ? nuxt._version : '')
              return { name, version }
            }),
          localModules: named
            .filter(m => isLocal(m.entryPath))
            .map(m => ({ name: m.meta.name!, path: toRelative(m.entryPath!) })),
          layers: layerDirs.filter(dir => !dir.startsWith('layers_dev/')),
          devLayers: layerDirs.filter(dir => dir.startsWith('layers_dev/')),
          versions: { nuxt: nuxt._version, node: process.version },
          compatibilityDate: formatCompatibilityDate(nuxt.options.compatibilityDate),
          git: readGitInfo(rootDir),
        }

        nuxt.options.runtimeConfig.public.devInfo = info
      })
    },
  ],
})
