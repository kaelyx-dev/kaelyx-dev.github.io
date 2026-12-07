/**
 * Build-time information about the Nuxt setup, shown on the development page.
 * Collected by the inline module in the dev root layer's nuxt.config.ts.
 */
export interface DevBuildInfo {
  /** Names of installed Nuxt modules from packages or Nuxt itself. */
  modules: string[]
  /** Modules loaded from source files in this project (for example the modules/ directory). */
  localModules: DevLocalModule[]
  /** Non-development layer directories, relative to the project root. */
  layers: string[]
  /** Development layer directories (under layers_dev), relative to the project root. */
  devLayers: string[]
}

/** A module loaded from a source file in this project. */
export interface DevLocalModule {
  /** Name from the module's meta. */
  name: string
  /** Entry file, relative to the project root. */
  path: string
}
