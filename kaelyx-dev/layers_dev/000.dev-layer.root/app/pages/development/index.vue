<template>
  <BaseSection title="development modules">
    <NavList :items="useNavigation().getChildren()" />
  </BaseSection>

  <BaseRow>
    <BaseSection title="site">
      <BaseTable fill :columns="DETAIL_COLUMNS" :rows="siteRows" row-key="label" headers="column" />
    </BaseSection>

    <BaseSection title="themes">
      <BaseTable fill
        :columns="[{ key: 'label', label: 'Theme' }, { key: 'name', label: 'Name' }, { key: 'scheme', label: 'Scheme' }]"
        :rows="themeList"
        row-key="name"
      >
        <template #cell-label="{ row }">
          {{ row.label }}
          <template v-if="row.name === themeConfig.default">(default)</template>
        </template>
      </BaseTable>
    </BaseSection>

    <BaseSection title="content collections">
      <BaseTable fill
        :columns="[{ key: 'name', label: 'Collection' }, { key: 'count', label: 'Entries' }]"
        :rows="collectionCounts ?? []"
        row-key="name"
      />
    </BaseSection>

    <BaseSection title="nuxt modules loaded">
      <BaseTable fill
        :columns="[{ key: 'name', label: 'Module' }, { key: 'version', label: 'Version' }]"
        :rows="devInfo.modules"
        row-key="name"
      >
        <template #cell-version="{ value }">{{ value || '-' }}</template>
      </BaseTable>
    </BaseSection>

    <BaseSection title="local modules loaded">
      <BaseTable fill
        :columns="[{ key: 'name', label: 'Module' }, { key: 'path', label: 'Path' }]"
        :rows="devInfo.localModules"
        row-key="path"
      />
    </BaseSection>
  </BaseRow>

  <BaseRow>
    <BaseSection title="layers loaded">
      <BaseTable fill :columns="[{ key: 'name', label: 'Layer' }]" :rows="layerRows" row-key="name" />
    </BaseSection>

    <BaseSection title="dev layers loaded">
      <BaseTable fill :columns="[{ key: 'name', label: 'Dev Layer' }]" :rows="devLayerRows" row-key="name" />
    </BaseSection>
  </BaseRow>

  <BaseSection title="npm package">
    <BaseRow>
      <BaseSection title="package">
        <BaseTable fill :columns="DETAIL_COLUMNS" :rows="packageRows" row-key="label" headers="column" />
      </BaseSection>

      <BaseSection title="scripts">
        <BaseTable fill
          :columns="[{ key: 'script', label: 'Script' }, { key: 'command', label: 'Command' }]"
          :rows="scriptRows"
          row-key="script"
        >
          <template #cell-command="{ value }"><code>{{ value }}</code></template>
        </BaseTable>
      </BaseSection>
    </BaseRow>

    <BaseRow>
      <BaseSection
        v-for="group in npm.dependencyGroups"
        :key="group.key"
        :title="`${group.label} (${group.dependencies.length})`"
      >
        <BaseTable fill
          :columns="[{ key: 'name', label: 'Package' }, { key: 'declared', label: 'Declared' }, { key: 'installed', label: 'Installed' }]"
          :rows="group.dependencies"
          row-key="name"
        >
          <template #cell-installed="{ value }">{{ value || 'not installed' }}</template>
        </BaseTable>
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
import type { TableColumn } from '#layers/base/app/components/base/Table/Table.type';

const environment = import.meta.env.MODE;

const config = useRuntimeConfig();
const devInfo = config.public.devInfo as unknown as DevBuildInfo;
const baseURL = config.app.baseURL;
const npm = devInfo.npm;

const themeList = Object.values(themes);

/** A label and value pair, for the tables with row headers. */
type DetailRow = { label: string, value: string };

const DETAIL_COLUMNS: TableColumn<DetailRow>[] = [
  { key: 'label', shrink: true },
  { key: 'value' },
];

const siteRows: DetailRow[] = [
  { label: 'Environment', value: environment },
  { label: 'Nuxt', value: devInfo.versions.nuxt },
  { label: 'Vue', value: vueVersion },
  { label: 'Node', value: devInfo.versions.node },
  { label: 'Compatibility date', value: devInfo.compatibilityDate || '-' },
  { label: 'Base URL', value: baseURL },
  { label: 'Git branch', value: devInfo.git.branch || '-' },
  {
    label: 'Git commit',
    value: `${devInfo.git.commit || '-'}${devInfo.git.dirty ? ' (uncommitted changes)' : ''}`,
  },
];

const packageRows: DetailRow[] = [
  { label: 'Name', value: npm.name || '-' },
  { label: 'Version', value: npm.version || '-' },
  { label: 'Module type', value: npm.type },
  { label: 'Private', value: npm.private ? 'yes' : 'no' },
  { label: 'Package manager', value: npm.packageManager || '-' },
  ...Object.entries(npm.engines ?? {}).map(([engine, range]) => ({ label: `Engine: ${engine}`, value: range })),
];

const scriptRows = Object.entries(npm.scripts ?? {}).map(([script, command]) => ({ script, command }));
const layerRows = devInfo.layers.map(name => ({ name }));
const devLayerRows = devInfo.devLayers.map(name => ({ name }));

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
