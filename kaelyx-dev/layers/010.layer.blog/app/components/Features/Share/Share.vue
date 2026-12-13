<template>
    <BaseAction icon-size="h3" icon="share" :tooltip="'Share this post'" @click="handleShareClick" />
</template>
<script lang="ts" setup>

const handleShareClick = async () => {
    useInteractive().nativeShare(
        useInteractive().createNativeShareObject({
            text: 'Check out this blog post!',
        })
    )
}


</script>