<template>
    <BaseSection :title="props.title" gap="2xs" flush>
        <BaseRow component="ul" class="projects-list" :columns="props.columns" fill gap="4xs">
            <li v-for="project in visibleProjects" :key="project.path">
                <ProjectsEntry
                :slug="project.path"
                :name="project.name"
                :description="project.description"
                :tags="project.tags"
                />
            </li>
        </BaseRow>
    </BaseSection>
</template>
<script lang="ts" setup>
import type { ProjectListProps } from './List.type'

const props = withDefaults(defineProps<ProjectListProps>(), {
    title: 'Projects',
    columns: 2,
})

/** The projects to show, cut to the limit when one is set. */
const visibleProjects = computed(() =>
    props.limit === undefined ? props.projects : props.projects.slice(0, Math.max(0, props.limit)))
</script>
