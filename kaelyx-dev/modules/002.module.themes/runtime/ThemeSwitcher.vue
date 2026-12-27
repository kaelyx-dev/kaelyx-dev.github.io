<template>
    <ClientOnly>
        <FormSelect
            v-model="selectedTheme"
            :options="themeOptions"
            :placeholder="placeholder"
            :label="label"
            :hide-label="hideLabel"
            :label-position="labelPosition"
        />
    </ClientOnly>
</template>

<script lang="ts" setup>
const props = withDefaults(defineProps<{
    /** Themes to leave out of the list. */
    exclude?: readonly ThemeName[]
    /** Label text. Defaults to 'Theme'. */
    label?: string
    /** Hides the label on screen but keeps it for screen readers. */
    hideLabel?: boolean
    /** Where the label shows, relative to the select. Defaults to 'top'. */
    labelPosition?: FormLabelPosition
}>(), {
    label: 'Theme',
})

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
