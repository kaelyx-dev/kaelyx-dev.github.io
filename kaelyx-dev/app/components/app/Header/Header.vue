<template>
    <header class="app-header">
        <BaseRow justify="between">
            <BaseColumn justify="start" gap="xs">
                <BaseText component="h2" :text="useKv().get('site.name')" />
                <PatternsNavList :items="navigation.getHeaderRoutes()" :opens-on="navigation.getOpensOn()" />
            </BaseColumn>
            Placeholder Theme Control
        </BaseRow>
    </header>
</template>

<script lang="ts" setup>
const navigation = useNavigation()
</script>
