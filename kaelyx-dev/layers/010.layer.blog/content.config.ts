import { defineContentConfig, defineCollection } from '@nuxt/content'
import { z } from 'zod'
import { rootSource } from '../005.layer.content/lib/source'

export default defineContentConfig({
  collections: {
    blog: defineCollection({
      type: 'page',
      source: rootSource('blog/**/*.md'),
      schema: z.object({
        date: z.date(),
        category: z.string().optional(),
        tags: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
        promoted: z.boolean().default(false),
        // Shown in the pinned section of the home page
        pinned: z.boolean().default(false),
        // Set at build time by the content:file:afterParse hook in nuxt.config.ts
        wordCount: z.number().optional()
      })
    })
  }
})
