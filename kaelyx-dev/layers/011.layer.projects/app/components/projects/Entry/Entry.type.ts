import type { Project } from '#layers/projects/shared/types/projects.types'

export interface ProjectEntryProps extends Partial<Project> {
    slug: string
}
