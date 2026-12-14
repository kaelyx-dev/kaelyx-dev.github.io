/**
 * Build-time information about the Nuxt setup, shown on the development page.
 * Collected by the inline module in the dev root layer's nuxt.config.ts when the dev server starts.
 */
export interface DevBuildInfo {
  modules: DevNuxtModule[]
  localModules: DevLocalModule[]
  layers: string[]
  devLayers: string[]
  /** Nuxt and Node versions used by the build. The Vue version is read on the page. */
  versions: { nuxt: string, node: string }
  /** The compatibilityDate setting, as text. */
  compatibilityDate: string
  /** Git state when the dev server started. Empty values if git is not available. */
  git: DevGitInfo
  /** Details from the project's package.json. */
  npm: DevNpmInfo
}

export interface DevNpmInfo {
  name: string
  version: string
  type: string
  private: boolean
  packageManager: string
  engines: Record<string, string>
  scripts: Record<string, string>
  dependencyGroups: DevNpmDependencyGroup[]
}

export interface DevNpmDependencyGroup {
  key: string
  label: string
  dependencies: DevNpmDependency[]
}

export interface DevNpmDependency {
  name: string
  declared: string
  installed: string
}

/** A module from a package or from Nuxt itself. */
export interface DevNuxtModule {
  name: string
  version: string
}

/** A module loaded from a source file in this project. */
export interface DevLocalModule {
  name: string
  path: string
}

/** Git branch and commit. */
export interface DevGitInfo {
  branch: string
  commit: string
  /** True if there were uncommitted changes. */
  dirty: boolean
}
