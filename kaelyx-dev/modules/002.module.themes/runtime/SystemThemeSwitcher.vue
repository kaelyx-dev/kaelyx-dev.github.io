<template>
    <ThemeSwitcher :exclude="exclude" />
</template>

<script lang="ts" setup>
const { system, listThemes } = useTheme()

/** Everything except the themes set by themes.system.light and themes.system.dark. */
const exclude = listThemes()
    .map(item => item.name)
    .filter(name => name !== system.light && name !== system.dark)
</script>
