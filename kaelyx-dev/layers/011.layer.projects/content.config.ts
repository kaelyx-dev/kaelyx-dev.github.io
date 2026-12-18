import { defineContentConfig, defineCollection } from '@nuxt/content'
import { z } from 'zod'
import { rootSource } from '../005.layer.content/lib/source'

export default defineContentConfig({
  collections: {
    projects: defineCollection({
      type: 'page',
      source: rootSource('projects/**/*.md'),
      schema: z.object({
        name: z.string(),
        description: z.string().optional(),
        image: z.string().optional().or(z.url().optional()),
        tags: z.array(z.string()).default([]),
        promoted: z.boolean().default(false),
        
        additional_info: z.object({
          live_link: z.url().optional(),
          repository: z.url().optional(),
          documentation: z.url().optional(),
          license: z.string().optional(),
          npm: z.url().optional()
        }).optional()
        
      })
    })
  }
})
