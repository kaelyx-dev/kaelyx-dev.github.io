<template>
    <ContentBlock slug="policy/privacy-policy" tag="section" />
</template>
<script lang="ts" setup>

definePageMeta({
    name: "Privacy Policy",
    title: 'Privacy Policy',
    NavigationMeta: {
        label: "Privacy Policy",
        visible: {
            footer: true,
            header: false
        }
    }
})

// Set here as useKv() cannot be used inside definePageMeta
const siteName = useKv().get('site.name')
useSeoMeta({
    description: `How ${siteName} handles your data. The site collects no data and uses no analytics or tracking.`
})

</script>