import { defineContentConfig, defineCollection } from '@nuxt/content'
import { z } from 'zod'
import { rootSource } from './lib/source'

export default defineContentConfig({
  collections: {
    site: defineCollection({
      type: 'page',
      source: rootSource('site/**/*.md'),
      schema: z.object({})
    })
  }
})