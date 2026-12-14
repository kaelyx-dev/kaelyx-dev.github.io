<template>
  <footer class="app-footer">
    <BaseSeparator orientation="horizontal" colour="border" padding="xs"/>
    <BaseRow justify="between">
      <p v-if="useKv().getBool('site.copyright.visible')">{{ copyrightText }}</p>
      <SocialList />
    </BaseRow>
  </footer>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import SocialList from '~/components/features/SocialList/SocialList.vue';
const currentYear = computed(() => useKv().get('site.copyright.year') ?? new Date().getFullYear());
const siteAuthor = computed(() => useKv().get('site.copyright.name') ?? 'Kaelyx');
const copyrightText = computed(() => `© ${currentYear.value} ${siteAuthor.value}.`);

</script>