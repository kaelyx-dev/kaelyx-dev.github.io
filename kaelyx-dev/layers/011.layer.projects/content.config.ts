import { defineContentConfig, defineCollection } from '@nuxt/content'
import { z } from 'zod'
import { rootSource } from '../005.layer.content/lib/source'

export default defineContentConfig({
  collections: {
    projects: defineCollection({
      type: 'page',
      source: rootSource('projects/**/*.md'),
      schema: z.object({
        date: z.date(),
        tags: z.array(z.string()).default([])
      })
    })
  }
})
