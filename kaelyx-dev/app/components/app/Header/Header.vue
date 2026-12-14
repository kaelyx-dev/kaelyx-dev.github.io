<template>
    <header class="app-header">
        <BaseRow justify="between">
            <BaseColumn justify="start" gap="xs">
                <BaseText colour="primary" component="h2" :text="useKv().get('site.name')" />
                <PatternsNavList :items="navigation.getHeaderRoutes()" :opens-on="navigation.getOpensOn()" />
            </BaseColumn>
            <ThemeSwitcher />
        </BaseRow>
        <BaseSeparator orientation="horizontal" colour="border" padding="xs"/>
    </header>
</template>

<script lang="ts" setup>
const navigation = useNavigation()
</script>
