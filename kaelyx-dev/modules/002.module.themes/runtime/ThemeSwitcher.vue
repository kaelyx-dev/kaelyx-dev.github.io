<template>
    <ClientOnly>
        <FormSelect v-model="selectedTheme" :options="themeOptions" :placeholder="placeholder" label="Theme" />
    </ClientOnly>
</template>

<script lang="ts" setup>
const props = defineProps<{
    /** Themes to leave out of the list. */
    exclude?: readonly ThemeName[]
}>()

const { theme, setTheme, listThemes, getTheme } = useTheme()

const isExcluded = (name: ThemeName) => props.exclude?.includes(name) ?? false

const themeOptions = computed<FormOption[]>(() => listThemes()
    .filter(item => !isExcluded(item.name))
    .map(item => ({ label: item.label, value: item.name })))

/** Names the active theme when it is excluded, so the select is never blank. */
const placeholder = computed(() => isExcluded(theme.value) ? getTheme(theme.value)?.label : undefined)

const selectedTheme = computed<string>({
    get: () => isExcluded(theme.value) ? '' : theme.value,
    set: (value) => { if (isThemeName(value)) setTheme(value) },
})
</script>
