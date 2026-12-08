<template>
    <header class="app-header">
        <BaseRow justify="between">
            <BaseColumn justify="start" gap="xs">
                <BaseText colour="primary" component="h2" :text="useKv().get('site.name')" />
                <PatternsNavList :items="navigation.getHeaderRoutes()" :opens-on="navigation.getOpensOn()" />
            </BaseColumn>
            <ClientOnly>
                <FormSelect v-model="selectedTheme" :options="themeOptions" label="Theme" />
            </ClientOnly>
        </BaseRow>
    </header>
</template>

<script lang="ts" setup>
import type { FormOption } from '~~/layers/002.layer.form/shared/types/form.types'

const navigation = useNavigation()
const { theme, setTheme, listThemes } = useTheme()

const themeOptions: FormOption[] = listThemes().map(item => ({ label: item.label, value: item.name }))

const selectedTheme = computed({
    get: () => theme.value,
    set: value => { setTheme(value as ThemeName) },
})
</script>
