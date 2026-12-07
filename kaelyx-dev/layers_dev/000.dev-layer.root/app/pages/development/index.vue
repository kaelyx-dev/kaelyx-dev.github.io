<template>
  <NavList :items="devRoutes" />
</template>

<script lang="ts" setup>
import NavList from '~/components/patterns/NavList/NavList.vue';


definePageMeta({
  name: 'Dev',
  NavigationMeta: {
    order: 999,
    visible: {
      header: true,
    }
  }
})

const devRoutes = useNavigation().getDevRoutes()

</script>