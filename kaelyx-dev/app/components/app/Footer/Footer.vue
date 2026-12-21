<template>
  <footer class="app-footer">
    <BaseSeparator orientation="horizontal" colour="border" padding="xs"/>
    <BaseRow justify="between">
      <p v-if="useContent().showCopyrightText()">{{ useContent().generateCopyrightText() }}</p>
      <SocialList />
    </BaseRow>
  </footer>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import SocialList from '~/components/features/SocialList/SocialList.vue';
</script>