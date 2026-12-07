// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'
import  fs  from 'node:fs'
import path from 'node:path'

const isDev = process.env.NODE_ENV === 'development'
const DEVELOPMENT_LAYERS_DIR = fileURLToPath(new URL('./layers_dev', import.meta.url))

const loadDevelopmentLayers = () => {
  if(!isDev || !fs.existsSync(DEVELOPMENT_LAYERS_DIR)) return []
  return fs.readdirSync(DEVELOPMENT_LAYERS_DIR)
    .map(layer => path.join(DEVELOPMENT_LAYERS_DIR, layer))
    .filter(layerPath => fs.statSync(layerPath).isDirectory())
    .sort()
    .reverse()
}

export default defineNuxtConfig({
  modules: [
    '@nuxt/content', 
    '@nuxt/image', 
    '@nuxt/scripts'
  ],
  content: {
    experimental: { sqliteConnector: 'native' }
  },
  css: ['~/assets/scss/main.scss'],
  alias: {
    '@styles': fileURLToPath(new URL('./app/assets/scss', import.meta.url)),
  },
  hooks: {
    'components:extend'(components) {
      const nonComponent = /\.(type|test|spec)\.ts$/
      for (let i = components.length - 1; i >= 0; i--) {
        if (nonComponent.test(components[i]!.filePath)) components.splice(i, 1)
      }
    }
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  typescript: {

    tsConfig: { include: ['../layers_dev/*/app/**/*', '../layers_dev/*/shared/**/*'] },
    nodeTsConfig: { include: ['../layers_dev/*/nuxt.config.*'] },
  },
  
  $development : {
    extends: loadDevelopmentLayers()
  }
})


