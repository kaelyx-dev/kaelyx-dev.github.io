<template>
  <NuxtLayout>
    <BaseColumn gap="s" align="start">
      <BaseText component="h1" :text="props.error.status?.toString()" />
      <BaseText component="p" :text="props.error.message" />
      <BaseAction icon="arrow-left" :action="goHome">Back to home</BaseAction>
    </BaseColumn>
  </NuxtLayout>
</template>

<script lang="ts" setup>
import type { NuxtError } from '#app'

/** The error Nuxt passes to the error page. */
const props = defineProps<{ error: NuxtError }>()

/**
 * Clears the error and goes to the home page. A plain link would change the route but leave the
 * error page showing, so clearError does the redirect instead.
 */
function goHome() {
  clearError({ redirect: '/' })
}
</script>
