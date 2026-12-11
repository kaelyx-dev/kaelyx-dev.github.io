<template>
    <BaseText component="p" text="Read Time: ">
        <BaseText component="span" :text="`${getReadTime} ${plural}`" colour="primary" />
    </BaseText>
</template>

<script lang="ts" setup>
import type { ReadTimeProps } from "./ReadTime.types"

const props = withDefaults(defineProps<ReadTimeProps>(), {
  wpm: 200
})

const MINIMUM_READ_TIME = 1
const getCalculatedWordsPerMinute = computed(() => +(useKv().get('blog.feature.read-time.wpm') ?? props.wpm))

const getContentCount = computed(() => {
    if (props.el) {
        return (props.el.textContent || '').trim().split(/\s+/).length
    } else if (props.content) {
        return (props.content || '').trim().split(/\s+/).length
    } else if (props.count) return props.count
    return 0
})
const getReadTime = computed(() => {
    const wordCount = getContentCount.value
    return Math.max(MINIMUM_READ_TIME, Math.ceil(wordCount / getCalculatedWordsPerMinute.value))
})

const plural = computed(() => getReadTime.value > 1 ? 'minutes' : 'minute')
</script>