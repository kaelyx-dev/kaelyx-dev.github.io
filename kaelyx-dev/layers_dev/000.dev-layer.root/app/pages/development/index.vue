<template>
  <BaseSection title="development modules">
    <NavList :items="useNavigation().getChildren()" />
  </BaseSection>

  <BaseRow>
    <BaseSection title="site">
      <table>
        <tbody>
          <tr>
            <th>Environment</th>
            <td>{{ environment }}</td>
          </tr>
          <tr>
            <th>Nuxt</th>
            <td>{{ devInfo.versions.nuxt }}</td>
          </tr>
          <tr>
            <th>Vue</th>
            <td>{{ vueVersion }}</td>
          </tr>
          <tr>
            <th>Node</th>
            <td>{{ devInfo.versions.node }}</td>
          </tr>
          <tr>
            <th>Compatibility date</th>
            <td>{{ devInfo.compatibilityDate || '-' }}</td>
          </tr>
          <tr>
            <th>Base URL</th>
            <td>{{ baseURL }}</td>
          </tr>
          <tr>
            <th>Git branch</th>
            <td>{{ devInfo.git.branch || '-' }}</td>
          </tr>
          <tr>
            <th>Git commit</th>
            <td>
              {{ devInfo.git.commit || '-' }}
              <template v-if="devInfo.git.dirty">(uncommitted changes)</template>
            </td>
          </tr>
        </tbody>
      </table>
    </BaseSection>

    <BaseSection title="themes">
      <table>
        <thead>
          <tr>
            <th>Theme</th>
            <th>Name</th>
            <th>Scheme</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="theme in themeList" :key="theme.name">
            <td>
              {{ theme.label }}
              <template v-if="theme.name === themeConfig.default">(default)</template>
            </td>
            <td>{{ theme.name }}</td>
            <td>{{ theme.scheme }}</td>
          </tr>
        </tbody>
      </table>
    </BaseSection>

    <BaseSection title="content collections">
      <table>
        <thead>
          <tr>
            <th>Collection</th>
            <th>Entries</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="collection in collectionCounts ?? []" :key="collection.name">
            <td>{{ collection.name }}</td>
            <td>{{ collection.count }}</td>
          </tr>
        </tbody>
      </table>
    </BaseSection>

    <BaseSection title="nuxt modules loaded">
      <table>
        <thead>
          <tr>
            <th>Module</th>
            <th>Version</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="module in devInfo.modules" :key="module.name">
            <td>{{ module.name }}</td>
            <td>{{ module.version || '-' }}</td>
          </tr>
        </tbody>
      </table>
    </BaseSection>

    <BaseSection title="local modules loaded">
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
    </BaseSection>
  </BaseRow>

  <BaseRow>
    <BaseSection title="layers loaded">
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
    </BaseSection>

    <BaseSection title="dev layers loaded">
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
    </BaseSection>
  </BaseRow>

  <BaseSection title="npm package">
    <BaseRow>
      <BaseSection title="package">
        <table>
          <tbody>
            <tr>
              <th>Name</th>
              <td>{{ npm.name || '-' }}</td>
            </tr>
            <tr>
              <th>Version</th>
              <td>{{ npm.version || '-' }}</td>
            </tr>
            <tr>
              <th>Module type</th>
              <td>{{ npm.type }}</td>
            </tr>
            <tr>
              <th>Private</th>
              <td>{{ npm.private ? 'yes' : 'no' }}</td>
            </tr>
            <tr>
              <th>Package manager</th>
              <td>{{ npm.packageManager || '-' }}</td>
            </tr>
            <tr v-for="(range, engine) in npm.engines" :key="engine">
              <th>Engine: {{ engine }}</th>
              <td>{{ range }}</td>
            </tr>
          </tbody>
        </table>
      </BaseSection>

      <BaseSection title="scripts">
        <table>
          <thead>
            <tr>
              <th>Script</th>
              <th>Command</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(command, script) in npm.scripts" :key="script">
              <td>{{ script }}</td>
              <td><code>{{ command }}</code></td>
            </tr>
          </tbody>
        </table>
      </BaseSection>
    </BaseRow>

    <BaseRow>
      <BaseSection
        v-for="group in npm.dependencyGroups"
        :key="group.key"
        :title="`${group.label} (${group.dependencies.length})`"
      >
        <table>
          <thead>
            <tr>
              <th>Package</th>
              <th>Declared</th>
              <th>Installed</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dependency in group.dependencies" :key="dependency.name">
              <td>{{ dependency.name }}</td>
              <td>{{ dependency.declared }}</td>
              <td>{{ dependency.installed || 'not installed' }}</td>
            </tr>
          </tbody>
        </table>
      </BaseSection>
    </BaseRow>
  </BaseSection>
</template>

<script lang="ts" setup>
import NavList from '~/components/patterns/NavList/NavList.vue';
import type { DevBuildInfo } from '#layers/dev-root/shared/types/dev-info.types';
import { version as vueVersion } from 'vue';
import { themes, themeConfig } from '#themes';
import contentManifest from '#content/manifest';
import type { Collections } from '@nuxt/content';

const environment = import.meta.env.MODE;

const config = useRuntimeConfig();
const devInfo = config.public.devInfo as unknown as DevBuildInfo;
const baseURL = config.app.baseURL;
const npm = devInfo.npm;

const themeList = Object.values(themes);

/** User collections from the content manifest. "info" is an internal Nuxt Content table. */
const collectionNames = Object.keys(contentManifest).filter(name => name !== 'info') as (keyof Collections)[];

/** Number of entries in each content collection. */
const { data: collectionCounts } = await useAsyncData('dev-collection-counts', () =>
  Promise.all(collectionNames.map(async name => ({ name, count: await queryCollection(name).count() }))),
);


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
