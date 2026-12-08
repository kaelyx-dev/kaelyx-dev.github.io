<template>
  <footer class="app-footer">
    <p v-if="useKv().getBool('site.copyright.visible')">{{ copyrightText }}</p>
  </footer>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
const currentYear = computed(() => useKv().get('site.copyright.year') ?? new Date().getFullYear());
const siteAuthor = computed(() => useKv().get('site.copyright.name') ?? 'Kaelyx');
const copyrightText = computed(() => `© ${currentYear.value} ${siteAuthor.value}.`);

</script>