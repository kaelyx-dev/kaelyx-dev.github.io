<template>
  <BaseColumn gap="l" class="uuid-generator">
  <BaseColumn gap="m" component="section" class="uuid-generator__part">
    <BaseText component="h2" text="Generate" />
    <BaseRow :columns="3" min-item-width="10rem" gap="s">
      <FormSelect v-model="type" label="Type" :options="TYPE_OPTIONS" />
      <FormInput
        v-model="countInput"
        type="number"
        :label="`Number of ${pluralNoun}`"
        :hint="`${MIN_COUNT} to ${MAX_COUNT}`"
        :constraints="{ min: MIN_COUNT, max: MAX_COUNT }"
      />
      <FormCheckboxGroup v-if="type !== 'ulid'" v-model="styleOptions" label="Format" :options="STYLE_OPTIONS" />
    </BaseRow>

    <BaseText component="p" colour="secondary" font-size="p1" class="uuid-generator__output" :text="output" />

    <BaseRow justify="start" gap="s">
      <BaseAction type="secondary" @click="regenerate">Generate new</BaseAction>
      <BaseAction type="secondary" @click="copy">Copy</BaseAction>
    </BaseRow>
  </BaseColumn>
  <BaseSeparator orientation="horizontal" />
  <BaseColumn gap="m" component="section" class="uuid-generator__part">
    <BaseText component="h2" text="Decode" />
    <BaseRow :columns="2" min-item-width="18rem" gap="l" align="start">
      <BaseColumn v-for="decoder in decoders" :key="decoder.label" gap="s">
        <FormInput
          v-model="decoder.input.value"
          :label="decoder.label"
          :placeholder="decoder.placeholder"
          autocomplete="off"
          :error="decoder.result.value.error"
        />
        <BaseTable
          v-if="decoder.result.value.rows.length"
          :columns="DECODE_COLUMNS"
          :rows="decoder.result.value.rows"
          row-key="label"
          headers="column"
          :caption="`Decoded ${decoder.label}`"
          caption-hidden
          fill
        >
          <template #cell-value="{ value }">
            <code>{{ value }}</code>
          </template>
        </BaseTable>
      </BaseColumn>
    </BaseRow>
  </BaseColumn>
  </BaseColumn>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue'
import { clamp } from '@kaelyx/ts-kit'
import type { FormOption } from '#layers/form/shared/types/form.types'
import type { TableColumn } from '#layers/base/app/components/base/Table/Table.type'
import type { UuidVersion } from '../utils/generateUuid'

type IdType = UuidVersion | 'ulid'
type DecodedRow = { label: string, value: string }

defineToolMeta({
  name: 'UUID and ULID Generator',
  description: 'Generate random (v4) or time-ordered (v7) UUIDs, or ULIDs, and decode their timestamps',
  keywords: ['uuid', 'guid', 'ulid', 'v4', 'v7', 'identifier', 'generator', 'decode', 'timestamp'],
})

const MIN_COUNT = 1
const MAX_COUNT = 100
const DEFAULT_COUNT = 1

const TYPE_OPTIONS: FormOption[] = [
  { value: 'v4', label: 'UUID version 4 (random)' },
  { value: 'v7', label: 'UUID version 7 (time-ordered)' },
  { value: 'ulid', label: 'ULID (time-ordered)' },
]

const STYLE_OPTIONS: FormOption[] = [
  { value: 'uppercase', label: 'Uppercase' },
  { value: 'no-hyphens', label: 'Remove hyphens' },
]

const toast = useToast()
const interactive = useInteractive()

const ready = ref(false)
const ids = ref<string[]>([])

const type = ref<IdType>('v4')
const countInput = ref<string | number>(DEFAULT_COUNT)
const styleOptions = ref<string[]>([])

const pluralNoun = computed(() => (type.value === 'ulid' ? 'ULIDs' : 'UUIDs'))

const count = computed(() => {
  const number = countInput.value === '' ? NaN : Number(countInput.value)
  return Number.isNaN(number) ? DEFAULT_COUNT : clamp(Math.round(number), { min: MIN_COUNT, max: MAX_COUNT }) ?? DEFAULT_COUNT
})

const formatted = computed(() => {
  if (type.value === 'ulid') return ids.value.join('\n')
  const uppercase = styleOptions.value.includes('uppercase')
  const noHyphens = styleOptions.value.includes('no-hyphens')
  return ids.value
    .map(id => (noHyphens ? id.replaceAll('-', '') : id))
    .map(id => (uppercase ? id.toUpperCase() : id))
    .join('\n')
})

const output = computed(() => (ready.value ? formatted.value : 'Generating...'))

function create() {
  return type.value === 'ulid' ? generateUlid() : generateUuid(type.value)
}

/** Replaces every ID. */
function regenerate() {
  if (!ready.value) return
  ids.value = Array.from({ length: count.value }, create)
}

// Changing the count keeps the existing IDs and adds or removes from the end
watch(count, (length) => {
  if (!ready.value) return
  const list = ids.value.slice(0, length)
  while (list.length < length) list.push(create())
  ids.value = list
})

// Existing IDs are the wrong type once it changes
watch(type, regenerate)

async function copy() {
  if (!ready.value) return
  const noun = ids.value.length === 1 ? pluralNoun.value.slice(0, -1) : pluralNoun.value
  if (await interactive.copyToClipboard(formatted.value)) toast.success(`${noun} copied to clipboard.`)
  else toast.error(`Could not copy the ${noun}. Your browser may not allow it.`)
}

const DECODE_COLUMNS: TableColumn<DecodedRow>[] = [
  { key: 'label', label: 'Part', shrink: true },
  { key: 'value', label: 'Value', breakAnywhere: true },
]

/** Table rows for a Unix ms timestamp. */
function timeRows(timestamp: number): DecodedRow[] {
  const date = new Date(timestamp)
  return [
    { label: 'Time (UTC)', value: date.toISOString() },
    { label: 'Time (local)', value: date.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' }) },
    { label: 'Unix ms', value: String(timestamp) },
  ]
}

/** Input and decoded result for one ID type. The decode function throws a readable Error for invalid input. */
function useDecoder(label: string, placeholder: string, decode: (value: string) => DecodedRow[]) {
  const input = ref('')
  const result = computed<{ rows: DecodedRow[], error?: string }>(() => {
    if (!input.value.trim()) return { rows: [] }
    try {
      return { rows: decode(input.value) }
    } catch (error) {
      return { rows: [], error: (error as Error).message }
    }
  })
  return { label, placeholder, input, result }
}

const decoders = [
  useDecoder('ULID', 'e.g. 01ARYZ6S41TSV4RRFFQ69G5FAV', (value) => {
    const { timestamp, randomness } = decodeUlid(value)
    return [...timeRows(timestamp), { label: 'Randomness (hex)', value: randomness }]
  }),
  useDecoder('UUID v7', 'e.g. 017f22e2-79b0-7cc3-98c4-dc0c0c07398f', value => timeRows(decodeUuidV7(value))),
]

// Client only, so SSG pre-rendering never bakes an ID into the HTML
onMounted(() => {
  ready.value = true
  regenerate()
})
</script>
