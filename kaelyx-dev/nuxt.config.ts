// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'
import  fs  from 'node:fs'
import path from 'node:path'
import type { Nuxt } from 'nuxt/schema'
import { parseConf } from './modules/000.module.kv/runtime/parse'

const isDev = process.env.NODE_ENV === 'development'
const LAYERS_DIR = fileURLToPath(new URL('./layers', import.meta.url))
const DEVELOPMENT_LAYERS_DIR = fileURLToPath(new URL('./layers_dev', import.meta.url))

/** Site details from config/site.conf, so the sitemap, robots.txt and RSS feed share one URL. */
const siteConf = parseConf(fs.readFileSync(new URL('./config/site.conf', import.meta.url), 'utf8'))

/** Lists the layer folders in a directory, highest number first, as Nuxt expects highest priority first. */
const listLayers = (dir: string) => {
  if(!fs.existsSync(dir)) return []
  return fs.readdirSync(dir)
    .map(layer => path.join(dir, layer))
    .filter(layerPath => fs.statSync(layerPath).isDirectory())
    .sort()
    .reverse()
}

const watchLocalLayers = (_options: unknown, nuxt: Nuxt) => {
  if (!nuxt.options.dev) return
  const layerDirs = nuxt.options._layers
    .map(layer => layer.cwd)
    .filter(dir => dir !== nuxt.options.rootDir && !/[\\/]node_modules[\\/]/.test(dir))
  // The SSR server picks up client watcher changes, so only the client watcher needs the folders
  nuxt.hook('vite:serverCreated', (server, { isClient }) => {
    if (isClient) server.watcher.add(layerDirs)
  })
}

export default defineNuxtConfig({
  // Nuxt finds these by itself, but a layer's own `extends` can then move a low layer above a higher one.
  // Listing them here keeps priority in folder number order.
  extends: listLayers(LAYERS_DIR),
  modules: [
    watchLocalLayers,
    '@nuxt/content',
    '@nuxt/image', 
    '@nuxt/scripts',
    '@nuxtjs/robots',
    '@nuxtjs/sitemap'
  ],
  site: {
    url: siteConf['site.url'],
    name: siteConf['site.name'],
    trailingSlash: true
  },
  // Pages are found by the crawler. Layers add their own entries through sitemap.sources in their nuxt.config.ts
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/sitemap.xml', '/robots.txt']
    }
  },
  content: {
    experimental: { sqliteConnector: 'native' }
  },
  // Keep icon names as written (GitHub.svg -> github, not git-hub) so they match the names used in config
  icons: { splitCamelCase: false },
  // The @styles alias comes from layers/000.layer.base
  css: ['~/assets/scss/main.scss'],
  hooks: {
    'components:extend'(components) {
      const nonComponent = /\.(type|test|spec)\.ts$/
      for (let i = components.length - 1; i >= 0; i--) {
        if (nonComponent.test(components[i]!.filePath)) components.splice(i, 1)
      }
    }
  },
  vite: {
    optimizeDeps: {
      include: [
        '@kaelyx/ts-kit',
        '@kaelyx/ts-kit/object',
        '@kaelyx/ts-kit/result',
        '@kaelyx/ts-kit/string'
      ]
    }
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  typescript: {

    tsConfig: { include: ['../layers_dev/*/app/**/*', '../layers_dev/*/shared/**/*'] },
    nodeTsConfig: { include: ['../layers_dev/*/nuxt.config.*'] },
  },
  
  $development : {
    extends: isDev ? listLayers(DEVELOPMENT_LAYERS_DIR) : []
  }
})
