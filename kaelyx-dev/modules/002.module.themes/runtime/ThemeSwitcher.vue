<template>
    <ClientOnly>
        <FormSelect v-model="selectedTheme" :options="themeOptions" label="Theme" />
    </ClientOnly>
</template>

<script lang="ts" setup>
const { theme, setTheme, listThemes } = useTheme()

const themeOptions: FormOption[] = listThemes().map(item => ({ label: item.label, value: item.name }))

const selectedTheme = computed({
    get: () => theme.value,
    set: value => { setTheme(value as ThemeName) },
})
</script>