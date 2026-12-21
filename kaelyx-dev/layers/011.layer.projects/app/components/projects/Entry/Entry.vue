<template>
    <BaseAction :href="props.slug">
        <BaseColumn gap="2xs">
            <BaseText :text="props.name" font-size="h6" colour="primary" />
            <BaseText v-if="props.description" colour="secondary" component="p" font-size="p2" :text="props.description" />
            <BaseText colour="primary" component="p" font-size="p3" :text="props.tags?.map(e => `#${e}`).join(' ')" />
        </BaseColumn>
    </BaseAction>
</template>
<script lang="ts" setup>
import type { ProjectEntryProps } from './Entry.type'

const props = withDefaults(defineProps<ProjectEntryProps>(), {
    
})

</script>