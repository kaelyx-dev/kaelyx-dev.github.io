<template>
    <BaseAction icon-size="h3" :action="handleCopyClick"  icon="link" tooltip="Copy a link to this page" />
</template>
<script setup lang="ts">

import type { CopyProps } from "./Copy.type"

const props = withDefaults(defineProps<CopyProps>(), {
    href: ''
})

const handleCopyClick = async () => {
    useInteractive().copyUrlToClipboard(props.href)
}

</script>