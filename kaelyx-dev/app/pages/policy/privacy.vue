<template>
    <ContentBlock slug="policy/privacy-policy" tag="section" />
</template>
<script lang="ts" setup>

definePageMeta({
    name: "Privacy Policy",
    title: 'Privacy Policy',
    description: 'How kaelyx handles your data. The site collects no data and uses no analytics or tracking.',
    NavigationMeta: {
        label: "Privacy Policy",
        visible: {
            footer: true,
            header: false
        }
    }
})

</script>