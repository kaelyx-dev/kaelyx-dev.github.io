<template>
  <BaseColumn gap="m" class="case-converter">
    <FormInput v-model="input" label="Text to convert" placeholder="e.g. parseJSONResponse or hello world" autocomplete="off" />
    <dl class="case-converter__results">
      <div v-for="result in results" :key="result.style" class="case-converter__result">
        <dt class="case-converter__label">{{ result.label }}</dt>
        <dd class="case-converter__value"><code>{{ result.value || '-' }}</code></dd>
      </div>
    </dl>
  </BaseColumn>
</template>

<script lang="ts" setup>
import { convertCase, type ConvertCaseStyle } from '@kaelyx/ts-kit/string'

defineToolMeta({
  name: 'Case converter',
  description: 'Convert text between camelCase, snake_case, kebab-case, PascalCase and other cases.',
  keywords: ['camel', 'snake', 'kebab', 'pascal', 'constant', 'title', 'case'],
  order: 1,
  navigation: true,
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

const input = ref<string | number>('')

const results = computed(() => CASES.map(({ style, label }) => ({
  style,
  label,
  value: convertCase(String(input.value), { to: style }),
})))
</script>
