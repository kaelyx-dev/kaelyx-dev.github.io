<template>
    <BaseAction icon-size="h3" icon="share" :tooltip="props.tooltip" @click="handleShareClick" />
</template>
<script lang="ts" setup>

import type { ShareProps } from "./Share.type"

const props = withDefaults(defineProps<ShareProps>(), {
    text: 'Check out this page!',
    tooltip: 'Share this page'
})

const interactive = useInteractive()
const toast = useToast()

const handleShareClick = async () => {
    const result = await interactive.nativeShare(
        interactive.createNativeShareObject({
            text: props.text,
        })
    )

    if (result === 'copied') toast.success('Link copied to clipboard.', { duration: 5000 })
    if (result === 'failed') toast.error('Could not share or copy the link. Your browser may not allow it.')
}

</script>
