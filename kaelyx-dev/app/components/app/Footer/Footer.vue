<template>
  <footer class="app-footer">
    <BaseSeparator orientation="horizontal" colour="border" padding="xs"/>
    <BaseRow justify="between">
      <p v-if="useContent().showCopyrightText()">{{ useContent().generateCopyrightText() }}</p>
      <BaseRow justify="end" align="center">
        <NavList :items="useNavigation().getFooterRoutes()" separator="·" gap="3xs" />
        <SocialList />
      </BaseRow>
    </BaseRow>
  </footer>
</template>

<script lang="ts" setup>
import SocialList from '~/components/features/SocialList/SocialList.vue';
import NavList from '~/components/patterns/NavList/NavList.vue';
</script>