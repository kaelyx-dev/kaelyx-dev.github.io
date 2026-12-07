<template>
    <header>
        {{ useKv().get('site.name') }}
        <PatternsNavList :items="navigation.getHeaderRoutes()" :opens-on="navigation.getOpensOn()" />
    </header>
</template>

<script lang="ts" setup>
const navigation = useNavigation()
</script>
