<template>
    <BaseAction icon-size="h3" icon="share" :tooltip="'Share this post'" @click="handleShareClick" />
</template>
<script lang="ts" setup>

const handleShareClick = async () => {
    if(!navigator.share || !navigator.canShare()) {
        alert('Sharing is not supported on this browser. Please copy the link manually. Apologies.')
        return
    }
    
    const shareData = {
        title: document.title,
        text: 'Check out this blog post!',
        url: window.location.href
    }
    
    try {   
        await navigator.share(shareData)
    } catch  (err) {
        console.error('Error sharing:', err)
    }
}


</script>