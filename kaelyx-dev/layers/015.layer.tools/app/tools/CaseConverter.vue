<template>
  <BaseColumn gap="m" class="case-converter">
    <FormInput v-model="input" label="Text to convert" placeholder="e.g. parseJSONResponse or hello world" autocomplete="off" />
    <BaseTable :columns="COLUMNS" :rows="results" row-key="style" headers="column" caption="Converted text" caption-hidden fill>
      <template #cell-value="{ value }">
        <code>{{ value || '-' }}</code>
      </template>
    </BaseTable>
  </BaseColumn>
</template>

<script lang="ts" setup>
import { convertCase, type ConvertCaseStyle } from '@kaelyx/ts-kit/string'
import type { TableColumn } from '#layers/base/app/components/base/Table/Table.type'

defineToolMeta({
  name: 'Case converter',
  description: 'Convert text between camelCase, snake_case, kebab-case, PascalCase and other cases.',
  keywords: ['camel', 'snake', 'kebab', 'pascal', 'constant', 'title', 'case'],
  order: 1,
  navigation: false,
})

const CASES: readonly { style: ConvertCaseStyle, label: string }[] = [
  { style: 'camel', label: 'camelCase' },
  { style: 'pascal', label: 'PascalCase' },
  { style: 'snake', label: 'snake_case' },
  { style: 'constant', label: 'CONSTANT_CASE' },
  { style: 'kebab', label: 'kebab-case' },
  { style: 'train', label: 'Train-Case' },
  { style: 'title', label: 'Title Case' },
  { style: 'lower', label: 'lower case' },
  { style: 'upper', label: 'UPPER CASE' },
  { style: 'flat', label: 'flatcase' },
]

type Result = { style: ConvertCaseStyle, label: string, value: string }

const COLUMNS: TableColumn<Result>[] = [
  { key: 'label', label: 'Case', shrink: true },
  { key: 'value', label: 'Result', breakAnywhere: true },
]

const input = ref<string | number>('')

const results = computed<Result[]>(() => CASES.map(({ style, label }) => ({
  style,
  label,
  value: convertCase(String(input.value), { to: style }),
})))
</script>
