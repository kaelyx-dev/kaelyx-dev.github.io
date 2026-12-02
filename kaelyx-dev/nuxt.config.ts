// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'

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
    // SCSS tools for any stylesheet or component: @use '@styles/tools' as *;
    '@styles': fileURLToPath(new URL('./app/assets/scss', import.meta.url)),
  },
  hooks: {
    // Only register components, not types or tests. Filters after scanning so it also covers
    // dirs added by modules (e.g. @nuxt/content's components/content/).
    'components:extend'(components) {
      const nonComponent = /\.(type|test|spec)\.ts$/
      for (let i = components.length - 1; i >= 0; i--) {
        if (nonComponent.test(components[i]!.filePath)) components.splice(i, 1)
      }
    }
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true }
})
