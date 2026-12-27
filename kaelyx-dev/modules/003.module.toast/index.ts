import { addComponent, addImports, addImportsDir, createResolver, defineNuxtModule } from 'nuxt/kit'

export default defineNuxtModule({
  meta: { name: 'toast', configKey: 'toast' },

  setup(_options, nuxt) {
    const { resolve: r } = createResolver(import.meta.url)

    // Styles live in scss/, not in the components. Uses @styles (000.layer.base) and @themes (002.module.themes)
    nuxt.options.css.push(r('./scss/toast.scss'))

    addImports([
      { name: 'useToast', from: r('./runtime/useToast') },
    ])

    // Auto-imports every type exported by the runtime *.types.ts files
    addImportsDir(r('./runtime/*.types.ts'))

    addComponent({ name: 'Toast', filePath: r('./runtime/Toast.vue') })
    addComponent({ name: 'ToastHost', filePath: r('./runtime/ToastHost.vue') })
  },
})
