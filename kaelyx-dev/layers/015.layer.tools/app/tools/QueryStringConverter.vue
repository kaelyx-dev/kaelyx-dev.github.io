<template>
  <BaseColumn gap="l" class="query-string-converter">
    <BaseColumn gap="s" component="section" class="query-string-converter__part">
      <BaseText component="h2" text="Object to query string" />
      <FormField
        label="Object (JSON)"
        :error="toQuery.error"
        v-slot="control"
      >
        <textarea
          v-model="objectInput"
          :id="control.id"
          class="field__control query-string-converter__textarea"
          rows="6"
          spellcheck="false"
          autocomplete="off"
          :aria-describedby="control.describedBy"
          :aria-invalid="control.invalid || undefined"
        />
      </FormField>
      <BaseText component="h3" font-size="p2" text="Query string" />
      <pre class="query-string-converter__output"><code>{{ toQuery.value || '-' }}</code></pre>
    </BaseColumn>

    <BaseColumn gap="s" component="section" class="query-string-converter__part">
      <BaseText component="h2" text="Query string to object" />
      <FormInput
        v-model="queryInput"
        label="Query string"
        placeholder="e.g. q=red+shoes&page=2"
        autocomplete="off"
      />
      <BaseText component="h3" font-size="p2" text="Object (JSON)" />
      <pre class="query-string-converter__output"><code>{{ fromQuery }}</code></pre>
    </BaseColumn>
  </BaseColumn>
</template>

<script lang="ts" setup>
import { fromQueryString, toQueryString, type ToQueryStringInput } from '@kaelyx/ts-kit/object'
import { parseJson } from '@kaelyx/ts-kit/string'

defineToolMeta({
  name: 'Query string converter',
  description: 'Convert an object to a URL query string, and a query string back to an object.',
  keywords: ['query', 'querystring', 'search params', 'url', 'json', 'encode', 'decode', 'parse'],
  order: 2,
  navigation: false,
})

const objectInput = ref('{\n  "q": "red shoes",\n  "page": 2,\n  "tags": ["new", "sale"]\n}')
const queryInput = ref<string | number>('q=red+shoes&page=2&tags=new&tags=sale')

const isScalar = (value: unknown): boolean =>
  value === null || ['string', 'number', 'boolean'].includes(typeof value)

/** Returns an error message for the first value that toQueryString cannot write, if any. */
const findUnsupportedValue = (input: Record<string, unknown>): string | undefined => {
  for (const [key, value] of Object.entries(input)) {
    const ok = Array.isArray(value) ? value.every(isScalar) : isScalar(value)
    if (!ok) return `"${key}" is nested. Only flat values and arrays of flat values are supported.`
  }
  return undefined
}

const toQuery = computed<{ value: string, error?: string }>(() => {
  if (!objectInput.value.trim()) return { value: '' }

  const parsed = parseJson(objectInput.value)
  if (!parsed.ok) return { value: '', error: `Not valid JSON: ${parsed.error.message}` }

  const input = parsed.value
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { value: '', error: 'Enter a JSON object, e.g. { "page": 2 }.' }
  }

  const error = findUnsupportedValue(input as Record<string, unknown>)
  return error ? { value: '', error } : { value: toQueryString(input as ToQueryStringInput) }
})

/** The query part of a full http(s) URL, else the input as it is. */
const toQueryPart = (input: string): string => {
  if (!/^https?:\/\//i.test(input)) return input
  try {
    return new URL(input).search
  }
  catch {
    return input
  }
}

const fromQuery = computed(() => {
  const input = String(queryInput.value).trim()
  return JSON.stringify(fromQueryString(toQueryPart(input)), null, 2)
})
</script>
