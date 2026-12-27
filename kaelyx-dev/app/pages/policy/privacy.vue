<template>
    <ContentBlock slug="policy/privacy-policy" tag="section" />
</template>
<script lang="ts" setup>

definePageMeta({
    name: "Privacy Policy",
    NavigationMeta: {
        label: "Privacy Policy",
        visible: {
            footer: true,
            header: false
        }
    }
})

</script>