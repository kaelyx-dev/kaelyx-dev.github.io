<template>
    <ClientOnly>
        <BaseAction :aria-label="label" :tooltip="label" @click="setTheme(next)">
            <Icon :name="isDark ? 'moon' : 'sun'" size="1.5em" />
        </BaseAction>
    </ClientOnly>
</template>

<script lang="ts" setup>
const { theme, system, setTheme, getTheme } = useTheme()

const isDark = computed(() => getTheme(theme.value)?.scheme === 'dark')

/** The system theme a click switches to. The icon shows this theme, not the active one. */
const next = computed(() => isDark.value ? system.light : system.dark)

const label = computed(() => `Switch to ${getTheme(next.value)?.label ?? next.value} theme`)
</script>
