import {
  defineNuxtModule, addTemplate, addTypeTemplate, addServerTemplate, addImports, addServerImports, createResolver,
  updateTemplates, useLogger,
} from '@nuxt/kit'
import { readFile, readdir } from 'node:fs/promises'
import { watch, type FSWatcher } from 'node:fs'
import { resolve } from 'pathe'
import { parseConf } from './runtime/parse'

export interface KvOptions {
  values?: Record<string, unknown>
  files?: string[] // extra .conf paths, relative to the layer declaring them (config/*.conf is loaded automatically)
}

declare module '@nuxt/schema' {
  interface NuxtConfig { kv?: KvOptions }
  interface NuxtHooks {
    'kv:extend': (kv: Record<string, unknown>) => void | Promise<void>
  }
}

const TEMPLATE_FILENAME = 'kv-defaults.mjs'
/** Virtual module holding the same store for Nitro server code, read through useServerKv(). */
const SERVER_TEMPLATE_FILENAME = '#kv-defaults'

export default defineNuxtModule<KvOptions>({
  meta: { name: 'kv', configKey: 'kv' },
  async setup(_merged, nuxt) {
    const { resolve: r } = createResolver(import.meta.url)
    const logger = useLogger('kv')

    // Directories and extra files that feed the store, collected on each load so the dev watcher knows what to watch
    const watchedDirs = new Set<string>()
    const watchedFiles = new Set<string>()

    /**
     * Builds the full key/value store from every source, lowest priority first.
     * Called once at setup and again in dev whenever a .conf file changes.
     */
    const loadKv = async () => {
      const kv: Record<string, unknown> = {}

      const load = async (path: string) => {
        watchedFiles.add(path)
        const contents = await readFile(path, 'utf8').catch(() => null)
        if (contents !== null) Object.assign(kv, parseConf(contents))
      }

      // Every config/*.conf in a directory, alphabetically so later files win predictably
      const loadConfigDir = async (dir: string) => {
        const configDir = resolve(dir, 'config')
        watchedDirs.add(configDir)
        const entries = await readdir(configDir, { withFileTypes: true }).catch(() => [])
        const files = entries.filter(e => e.isFile() && e.name.endsWith('.conf')).map(e => e.name).sort()
        for (const file of files) Object.assign(kv, parseConf(await readFile(resolve(configDir, file), 'utf8')))
      }

      // Module's own config/ provides the lowest-priority defaults
      await loadConfigDir(r('.'))

      // _layers[0] is the root project, so walk from the deepest layer up and let the root win
      for (const layer of [...nuxt.options._layers].reverse()) {
        const root = layer.config.rootDir ?? layer.cwd
        if (root) await loadConfigDir(root)
        const opts = layer.config.kv as KvOptions | undefined
        if (!opts) continue
        if (root) for (const file of opts.files ?? []) await load(resolve(root, file))
        Object.assign(kv, opts.values)
      }

      return kv
    }

    let kv = await loadKv()

    // Give other modules a chance to contribute once they've all been set up
    nuxt.hook('modules:done', () => nuxt.callHook('kv:extend', kv))

    addTemplate({
      filename: TEMPLATE_FILENAME,
      getContents: () => `export default ${JSON.stringify(kv, null, 2)}`,
    })
    addTypeTemplate({
      filename: 'types/kv-defaults.d.ts',
      getContents: () =>
        `declare module '#build/kv-defaults.mjs' { const d: Record<string, unknown>; export default d }`,
    })

    // Server copy of the store. getContents runs on each Nitro build, so it picks up kv:extend changes and dev reloads
    addServerTemplate({
      filename: SERVER_TEMPLATE_FILENAME,
      getContents: () => `export default ${JSON.stringify(kv, null, 2)}`,
    })
    addTypeTemplate({
      filename: 'types/kv-server-defaults.d.ts',
      getContents: () =>
        `declare module '${SERVER_TEMPLATE_FILENAME}' { const d: Record<string, unknown>; export default d }`,
    }, { nitro: true, nuxt: false })

    addServerImports([
      { name: 'useServerKv', from: r('./runtime/server/useServerKv') },
      { name: 'LIST_DELIMITER', from: r('./runtime/shared') },
    ])

    // Captured so a dev config change can ask Nitro to rebuild with the new server template
    let reloadNitro: (() => Promise<unknown>) | undefined
    nuxt.hook('nitro:init', (nitro) => {
      reloadNitro = () => nitro.hooks.callHook('rollup:reload')
    })

    addImports([
      { name: 'useKv', from: r('./runtime/useKv') },
      { name: 'LIST_DELIMITER', from: r('./runtime/useKv') },
      { name: 'parseConf', from: r('./runtime/parse') },
    ])

    if (nuxt.options.dev && !nuxt.options._prepare) watchConfig()

    /**
     * Watches every config directory and extra .conf file. On a change the store is rebuilt and only the
     * kv-defaults template is regenerated, which Vite pushes to the client as an HMR update (handled in
     * runtime/useKv.ts) rather than restarting the dev server. Nitro is also rebuilt so server code sees
     * the change through useServerKv().
     */
    function watchConfig() {
      const watchers: FSWatcher[] = []
      let timer: ReturnType<typeof setTimeout> | undefined

      const reload = () => {
        // fs.watch often fires several events for one save, wait for them to settle
        clearTimeout(timer)
        timer = setTimeout(async () => {
          try {
            kv = await loadKv()
            await nuxt.callHook('kv:extend', kv)
            await updateTemplates({ filter: t => t.filename === TEMPLATE_FILENAME })
            await reloadNitro?.()
            logger.info('Config reloaded')
          }
          catch (error) {
            logger.error('Could not reload config', error)
          }
        }, 100)
      }

      const add = (path: string, isDir: boolean) => {
        try {
          watchers.push(watch(path, (_event, file) => {
            if (!isDir || file?.toString().endsWith('.conf')) reload()
          }))
        }
        catch {
          // the path does not exist (for example a layer with no config/ directory), so there is nothing to watch
        }
      }

      for (const dir of watchedDirs) add(dir, true)
      for (const file of watchedFiles) add(file, false)

      nuxt.hook('close', () => {
        clearTimeout(timer)
        for (const watcher of watchers) watcher.close()
      })
    }
  },
})
