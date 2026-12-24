<template>
    <BaseText component="p" :text="labelText">
        <BaseText component="span" :text="readTime" colour="primary" />
    </BaseText>
</template>

<script lang="ts" setup>
import type { ReadTimeProps } from "./ReadTime.types"

const props = withDefaults(defineProps<ReadTimeProps>(), {
    wpm: 200,
    label: 'Read Time: ',
    showLabel: true,
    // Vue would set a missing boolean to false; undefined keeps the useDuration default
    collapse: undefined
})

const { countWords, getReadTime, formatReadTime } = useBlog()

const wordCount = computed(() => props.count ?? countWords(props.el?.textContent ?? props.content ?? ''))
const readTime = computed(() => formatReadTime(getReadTime(wordCount.value, props.wpm), {
    collapse: props.collapse,
    maxUnit: props.maxUnit
}))
/** Falls back to a space, as BaseText renders nothing when its text is empty. */
const labelText = computed(() => (props.showLabel && props.label) || ' ')
</script>