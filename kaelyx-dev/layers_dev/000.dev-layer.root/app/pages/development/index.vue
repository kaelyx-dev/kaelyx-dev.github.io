<template>
  Dev Homepage

  <NavList :items="useNavigation().getChildren()" />

  <div>
    Environment
    {{ environment }}
  </div>
  <div>
    Nuxt Modules Loaded
    <table>
      <thead>
        <tr>
          <th>Module</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="module in devInfo.modules" :key="module">
          <td>{{ module }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div>
    Local Modules Loaded
    <table>
      <thead>
        <tr>
          <th>Module</th>
          <th>Path</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="module in devInfo.localModules" :key="module.path">
          <td>{{ module.name }}</td>
          <td>{{ module.path }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div>
    Layers Loaded
    <table>
      <thead>
        <tr>
          <th>Layer</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="layer in devInfo.layers" :key="layer">
          <td>{{ layer }}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div>
    Dev Layers Loaded
    <table>
      <thead>
        <tr>
          <th>Dev Layer</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="devLayer in devInfo.devLayers" :key="devLayer">
          <td>{{ devLayer }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script lang="ts" setup>
import NavList from '~/components/patterns/NavList/NavList.vue';
import type { DevBuildInfo } from '../../../shared/types/dev-info.types';

const environment = import.meta.env.MODE;

const devInfo = useRuntimeConfig().public.devInfo as DevBuildInfo;


definePageMeta({
  name: 'Dev',
  NavigationMeta: {
    order: 999,
    visible: {
      header: true,
    }
  }
})

</script>