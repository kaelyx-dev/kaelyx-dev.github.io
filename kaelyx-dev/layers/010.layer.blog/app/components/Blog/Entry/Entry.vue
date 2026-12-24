<template>
    <BaseAction :href="props.path" :label="props.title">
        <BaseColumn gap="3xs">
            <BaseRow gap="2xs" align-items="center" justify="between">
                <BaseText colour="secondary" component="p" font-size="p3-bold" :text="useBlog().formatBlogDate(props.date)" />
                <BaseText v-if="props.category" colour="secondary" component="p" font-size="p3-bold" :text="props.category" />
            </BaseRow>
            <BaseSeparator v-if="props.category" orientation="horizontal" />
            <BaseColumn gap="2xs">
                <BaseText colour="primary" component="h2" font-size="h6" :text="props.title" />
                <BaseText v-if="props.description" colour="secondary" component="p" font-size="p2" :text="props.description" />
                <BaseText colour="primary" component="p" font-size="p3" :text="props.tags?.map(e => `#${e}`).join(' ')" />
                <FeaturesReadTime v-if="props.wordCount" :count="props.wordCount" colour="secondary" font-size="p3" />
            </BaseColumn>
        </BaseColumn>
    </BaseAction>
</template>
<script lang="ts" setup>
import type { EntryProps } from './Entry.types'

const props = withDefaults(defineProps<EntryProps>(), {
    category: '',
    description: '',
    tags: () => []
})

</script>