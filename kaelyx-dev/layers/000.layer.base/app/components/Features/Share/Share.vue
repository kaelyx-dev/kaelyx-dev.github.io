<template>
    <BaseAction icon-size="h3" icon="share" :tooltip="props.tooltip" @click="handleShareClick" />
</template>
<script lang="ts" setup>

import type { ShareProps } from "./Share.type"

const props = withDefaults(defineProps<ShareProps>(), {
    text: 'Check out this page!',
    tooltip: 'Share this page'
})

const handleShareClick = async () => {
    useInteractive().nativeShare(
        useInteractive().createNativeShareObject({
            text: props.text,
        })
    )
}

</script>
