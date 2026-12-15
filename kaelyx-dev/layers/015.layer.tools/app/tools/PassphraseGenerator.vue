<template>
  <BaseColumn gap="m" class="passphrase-generator">
    <BaseRow :columns="3" min-item-width="10rem" gap="s">
      <FormInput
        v-model="countInput"
        type="number"
        label="Number of words"
        :hint="`${MIN_WORDS} to ${MAX_WORDS}`"
        :constraints="{ min: MIN_WORDS, max: MAX_WORDS }"
      />
      <FormSelect v-model="separator" label="Separator" :options="SEPARATOR_OPTIONS" />
      <FormCheckboxGroup v-model="styleOptions" label="Style" :options="STYLE_OPTIONS" />
    </BaseRow>

    <BaseText component="p" colour="secondary" font-size="p1" :text="output"/>

    <BaseRow justify="start" gap="s">
      <BaseAction type="secondary" @click="regenerate">Generate new</BaseAction>
      <BaseAction type="secondary" @click="copy">Copy</BaseAction>
    </BaseRow>

    <BaseText component="p" colour="secondary" font-size="p3" text="Words from the ">
      <BaseAction type="link" href="https://www.eff.org/dice" external>EFF Large Wordlist</BaseAction>,
      licensed CC BY 4.0 
    </BaseText>
  </BaseColumn>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue'
import { clamp } from '@kaelyx/ts-kit'
import type { FormOption } from '#layers/form/shared/types/form.types'

defineToolMeta({
  name: 'Passphrase Generator',
  description: 'Generate secure passphrases from the EFF Large Wordlist',
  keywords: ['passphrase', 'password', 'generator', 'EFF', 'wordlist', 'diceware'],
})

const MIN_WORDS = 1
const MAX_WORDS = 20
const DEFAULT_WORDS = 6

const SEPARATOR_OPTIONS: FormOption[] = [
  { value: ' ', label: 'Space' },
  { value: '-', label: 'Hyphen (-)' },
  { value: '.', label: 'Full stop (.)' },
  { value: '_', label: 'Underscore (_)' },
  { value: '', label: 'None' },
]

const STYLE_OPTIONS: FormOption[] = [{ value: 'capitalise', label: 'Capitalise words' }]

const toast = useToast()
const interactive = useInteractive()

const wordlist = ref<string[]>([])
const status = ref<'loading' | 'ready' | 'error'>('loading')
const picked = ref<string[]>([])

const countInput = ref<string | number>(DEFAULT_WORDS)
const separator = ref('-')
const styleOptions = ref<string[]>([])

const count = computed(() => {
  const number = countInput.value === '' ? NaN : Number(countInput.value)
  return Number.isNaN(number) ? DEFAULT_WORDS : clamp(Math.round(number), { min: MIN_WORDS, max: MAX_WORDS }) ?? DEFAULT_WORDS
})

const passphrase = computed(() => {
  const capitalise = styleOptions.value.includes('capitalise')
  return picked.value
    .map(word => (capitalise ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(separator.value)
})

const output = computed(() => {
  if (status.value === 'loading') return 'Loading wordlist...'
  if (status.value === 'error') return 'Could not load the wordlist. Reload the page to try again.'
  return passphrase.value
})

function randomWord() {
  return wordlist.value[secureRandomInt(wordlist.value.length)]!
}

/** Replaces every word. */
function regenerate() {
  if (status.value !== 'ready') return
  picked.value = Array.from({ length: count.value }, randomWord)
}

// Changing the count keeps the existing words and adds or removes from the end
watch(count, (length) => {
  if (status.value !== 'ready') return
  const words = picked.value.slice(0, length)
  while (words.length < length) words.push(randomWord())
  picked.value = words
})

async function copy() {
  if (status.value !== 'ready') return
  if (await interactive.copyToClipboard(passphrase.value)) toast.success('Passphrase copied to clipboard.')
  else toast.error('Could not copy the passphrase. Your browser may not allow it.')
}

// Client only, so SSG pre-rendering never fetches the list or bakes a passphrase into the HTML
onMounted(async () => {
  try {
    wordlist.value = await loadEffWordlist()
    status.value = 'ready'
    regenerate()
  } catch (error) {
    console.error(error)
    status.value = 'error'
  }
})
</script>
