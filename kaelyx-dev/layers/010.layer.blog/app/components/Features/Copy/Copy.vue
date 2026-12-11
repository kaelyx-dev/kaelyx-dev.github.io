<template>
    <BaseAction icon-size="h3" :action="handleCopyClick"  icon="link" tooltip="Copy a link to this page" />
</template>
<script setup lang="ts">

import type { CopyProps } from "./Copy.type"

const props = withDefaults(defineProps<CopyProps>(), {
    href: ''
})

const getHref = computed(() => props.href || window.location.href)

const handleCopyClick = async () => {
    try {
        await navigator.clipboard.writeText(getHref.value)
    } catch (err) {
        console.error('Failed to copy: ', err)
    }
}

</script>