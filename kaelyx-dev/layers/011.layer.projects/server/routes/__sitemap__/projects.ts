import { queryCollection } from '@nuxt/content/server'
import { defineSitemapEventHandler } from '#imports'

/**
 * Sitemap entries for all projects. Projects have no date, so lastmod is left out.
 * Registered as a sitemap source in the projects layer's nuxt.config.ts.
 */
export default defineSitemapEventHandler(async (event) => {
    const projects = await queryCollection(event, 'projects').select('path').all()

    return projects.map(({ path }) => ({ loc: path }))
})
