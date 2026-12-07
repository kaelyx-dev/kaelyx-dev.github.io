<template>
    <header>
        {{ useKv().get('site.name') }}
        <PatternsNavList :items="useNavigation().getHeaderRoutes()" />
    </header>
</template>

<script lang="ts" setup>
</script>
