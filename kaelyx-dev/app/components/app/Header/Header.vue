<template>
    <header class="app-header">
        <BaseRow justify="between">
            <BaseColumn justify="start" gap="xs">
                <BaseText colour="primary" component="h2" :text="useKv().get('site.name')" />
                <PatternsNavList :items="navigation.getHeaderRoutes()" :opens-on="navigation.getOpensOn()" />
            </BaseColumn>
            <ThemeSwitcher />
        </BaseRow>
    </header>
</template>

<script lang="ts" setup>
const navigation = useNavigation()
</script>
