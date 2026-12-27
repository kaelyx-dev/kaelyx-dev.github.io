import { defineNuxtConfig } from 'nuxt/config'
import type { Nuxt } from 'nuxt/schema'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import type {
  DevBuildInfo,
  DevGitInfo,
  DevNpmDependencyGroup,
  DevNpmInfo,
} from './shared/types/dev-info.types'

// ---------------------------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------------------------

/** Dependency groups to show, in display order. Groups missing from package.json are skipped. */
const DEPENDENCY_GROUPS: ReadonlyArray<[key: string, label: string]> = [
  ['dependencies', 'dependencies'],
  ['devDependencies', 'dev dependencies'],
  ['peerDependencies', 'peer dependencies'],
  ['optionalDependencies', 'optional dependencies'],
]

const EMPTY_GIT_INFO: DevGitInfo = { branch: '', commit: '', dirty: false }

const EMPTY_NPM_INFO: DevNpmInfo = {
  name: '',
  version: '',
  type: '',
  private: false,
  packageManager: '',
  engines: {},
  scripts: {},
  dependencyGroups: [],
}

/** Placeholder for the runtime config. Filled in by collectDevInfo when the dev server starts. */
const EMPTY_DEV_INFO: DevBuildInfo = {
  modules: [],
  localModules: [],
  layers: [],
  devLayers: [],
  versions: { nuxt: '', node: '' },
  compatibilityDate: '',
  git: EMPTY_GIT_INFO,
  npm: EMPTY_NPM_INFO,
}

// ---------------------------------------------------------------------------------------------
// Readers
// ---------------------------------------------------------------------------------------------

/** Reads and parses a JSON file, or returns undefined if it is missing or not valid. */
const readJson = (file: string): Record<string, any> | undefined => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return undefined
  }
}

/** Reads the git branch, commit and working tree state. Returns empty values if git fails. */
const readGitInfo = (cwd: string): DevGitInfo => {
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

  try {
    return {
      branch: git('branch', '--show-current') || '(detached)',
      commit: git('rev-parse', '--short', 'HEAD'),
      dirty: git('status', '--porcelain') !== '',
    }
  } catch {
    return EMPTY_GIT_INFO
  }
}

/**
 * Reads the project's package.json, and finds the installed version of each dependency in
 * node_modules. With pnpm, node_modules entries are links, which readFileSync follows.
 */
const readNpmInfo = (cwd: string): DevNpmInfo => {
  const pkg = readJson(path.join(cwd, 'package.json'))
  if (!pkg) return EMPTY_NPM_INFO

  const installedVersion = (name: string): string =>
    readJson(path.join(cwd, 'node_modules', name, 'package.json'))?.version ?? ''

  const dependencyGroups: DevNpmDependencyGroup[] = DEPENDENCY_GROUPS
    .filter(([key]) => pkg[key] && Object.keys(pkg[key]).length > 0)
    .map(([key, label]) => ({
      key,
      label,
      dependencies: Object.entries(pkg[key] as Record<string, string>)
        .map(([name, declared]) => ({ name, declared, installed: installedVersion(name) })),
    }))

  return {
    name: pkg.name ?? '',
    version: pkg.version ?? '',
    type: pkg.type ?? 'commonjs',
    private: pkg.private === true,
    packageManager: pkg.packageManager ?? '',
    engines: pkg.engines ?? {},
    scripts: pkg.scripts ?? {},
    dependencyGroups,
  }
}

/** Gives the compatibilityDate setting as text. It can be a single date or one per platform. */
const formatCompatibilityDate = (value: unknown): string => {
  if (!value) return ''
  if (typeof value === 'string') return value

  const entries = value as Record<string, string>
  if (Object.keys(entries).length === 1 && entries.default) return entries.default
  return Object.entries(entries).map(([key, date]) => `${key}: ${date}`).join(', ')
}

// ---------------------------------------------------------------------------------------------
// Collection
// ---------------------------------------------------------------------------------------------

/**
 * True for a module loaded from a source file in this project. Package modules record their
 * package name as the entry path, Nuxt's built-in modules have none, and local modules record an
 * absolute file path.
 */
const isLocalModule = (entryPath?: string): entryPath is string =>
  !!entryPath && path.isAbsolute(entryPath) && !/[\\/]node_modules[\\/]/.test(entryPath)

/** Collects the build information shown on the /development page. */
const collectDevInfo = (nuxt: Nuxt): DevBuildInfo => {
  const rootDir = nuxt.options.rootDir
  const toRelative = (dir: string) => path.relative(rootDir, dir).replace(/\\/g, '/') || '(root)'

  const layerDirs = nuxt.options._layers.map(layer => toRelative(layer.config.rootDir ?? layer.cwd))
  const isDevLayer = (dir: string) => dir.startsWith('layers_dev/')

  // Modules with no meta name (such as the inline module in this file) are left out.
  const named = nuxt.options._installedModules.filter(m => !!m.meta?.name)
  const packageModules = named.filter(m => !isLocalModule(m.entryPath))
  const localModules = named.filter(m => isLocalModule(m.entryPath))

  return {
    modules: packageModules.map(m => {
      const name = m.meta.name!
      const version = m.meta.version ?? (name.startsWith('nuxt:') ? nuxt._version : '')
      return { name, version }
    }),
    localModules: localModules.map(m => ({ name: m.meta.name!, path: toRelative(m.entryPath!) })),
    layers: layerDirs.filter(dir => !isDevLayer(dir)),
    devLayers: layerDirs.filter(isDevLayer),
    versions: { nuxt: nuxt._version, node: process.version },
    compatibilityDate: formatCompatibilityDate(nuxt.options.compatibilityDate),
    git: readGitInfo(rootDir),
    npm: readNpmInfo(rootDir),
  }
}

// ---------------------------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------------------------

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
      devInfo: EMPTY_DEV_INFO,
    },
  },

  modules: [
    (_options, nuxt) => {
      nuxt.hook('modules:done', () => {
        // Nuxt types devInfo from the placeholder above (where [] has no item type), so the
        // collected info is copied into it rather than assigned over it.
        Object.assign(nuxt.options.runtimeConfig.public.devInfo, collectDevInfo(nuxt))
      })
    },
  ],
})
