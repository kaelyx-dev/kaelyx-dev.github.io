import type { ProjectListItem } from '#layers/projects/shared/types/projects.types'

export interface ProjectListProps {
    /** Projects to show, in order, e.g. from useProjects().getPromotedProjects(). */
    projects: readonly ProjectListItem[]
    /** Title shown above the list. Defaults to 'Projects'. Set to an empty string to hide it. */
    title?: string
    /** Most projects on one line, passed to BaseRow. Defaults to 2. */
    columns?: number
    /** Most projects to show, taken from the start of the list. All of them when not set. */
    limit?: number
}
