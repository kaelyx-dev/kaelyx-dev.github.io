import type { CollectionQueryBuilder, Collections } from '@nuxt/content'
import type { ProjectLookupOptions } from '#layers/projects/shared/types/projects.types'

/** Name of the projects index route, as set by definePageMeta in pages/projects/index.vue. */
const PROJECT_ROUTE_NAME = 'Projects'

/** Fields loaded for each project in a list. */
const PROJECT_LIST_FIELDS = ['name', 'path', 'description', 'tags'] as const

type ProjectQuery = CollectionQueryBuilder<Collections['projects']>

export const useProjects = () => {

    /** Loads list projects, without their bodies. The key must be unique to what refine does. */
    const fetchProjects = (
        key: string,
        options?: ProjectLookupOptions,
        refine: (query: ProjectQuery) => ProjectQuery = query => query,
    ) => {
        const count = options?.count
        return useAsyncData(`projects:${key}:${count ?? '*'}`, async () => {
            // The query builder reads a limit of 0 as no limit
            if (count !== undefined && count <= 0) return []
            const query = refine(queryCollection('projects'))
            if (count !== undefined) query.limit(count)
            return query.select(...PROJECT_LIST_FIELDS).all()
        })
    }

    /** Gets the projects for a list, in file name order. */
    const getProjects = (options?: ProjectLookupOptions) => fetchProjects('list', options)

    /** Gets projects with `promoted: true` in their front matter, in file name order. */
    const getPromotedProjects = (options?: ProjectLookupOptions) =>
        fetchProjects('promoted', options, query => query.where('promoted', '=', true))

    return {
        getProjects,
        getPromotedProjects,
        PROJECT_ROUTE_NAME,
    }
}

export default useProjects
