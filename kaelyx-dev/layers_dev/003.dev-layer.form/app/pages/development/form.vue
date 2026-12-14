<template>
  <!-- Single root, so the page keeps its own vertical rhythm; main's stack gap does not reach inside it -->
  <div class="stack stack--gap-l">
    <BaseSection title="Settings">
      <BaseRow align="start">
        <FormInput v-model="label" label="Label text" />
        <FormInput v-model="placeholder" label="Placeholder text" hint="Input and select only" />
        <FormInput v-model="hint" label="Hint text" hint="Leave empty for no hint" />
        <FormInput v-model="error" label="Error text" hint="Leave empty for a valid field" />
      </BaseRow>
      <FormCheckboxGroup v-model="flags" label="Options" :options="flagOptions" inline />
    </BaseSection>

    <BaseRow align="start">
      <BaseSection title="Form Input">
        <FormInput v-model="inputValue" v-bind="shared" :type="inputType" :placeholder="placeholder" />
        <FormSelect v-model="inputType" label="Type" :options="inputTypeOptions" />
        <p>Value: {{ inputValue }} ({{ typeof inputValue }})</p>
      </BaseSection>

      <BaseSection title="Form Select">
        <FormSelect v-model="selectValue" v-bind="shared" :placeholder="placeholder" :options="fruitOptions" />
        <p>Value: {{ selectValue || '(empty)' }}</p>
      </BaseSection>

      <BaseSection title="Form Checkbox Group">
        <FormCheckboxGroup v-model="checkboxValue" v-bind="shared" :options="fruitOptions" :inline="flags.includes('inline')" />
        <p>Value: {{ checkboxValue.length ? checkboxValue.join(', ') : '(none)' }}</p>
      </BaseSection>

      <BaseSection title="Form Chip Group">
        <FormChipGroup v-model="chipValue" v-bind="shared" :options="fruitOptions" />
        <p>Value: {{ chipValue.length ? chipValue.join(', ') : '(none)' }}</p>
      </BaseSection>
    </BaseRow>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import type { FormOption } from '~~/layers/002.layer.form/shared/types/form.types'
import type { InputType } from '~~/layers/002.layer.form/app/components/form/Input/Input.type'

definePageMeta({
  name: 'Form Layer',
  NavigationMeta: {
    order: 2,
    parent: 'Dev'
  }
})

// Settings shared by the three specimens
const label = ref('Favourite fruit')
const placeholder = ref('Choose one')
const hint = ref('')
const error = ref('')
const flags = ref<string[]>([])

const flagOptions: FormOption[] = [
  { label: 'Hide label', value: 'hideLabel' },
  { label: 'Required', value: 'required' },
  { label: 'Disabled', value: 'disabled' },
  { label: 'Inline checkboxes', value: 'inline' },
]

/** FormField props from the settings, bound to each specimen. */
const shared = computed(() => ({
  label: label.value,
  hint: hint.value || undefined,
  error: error.value || undefined,
  hideLabel: flags.value.includes('hideLabel'),
  required: flags.value.includes('required'),
  disabled: flags.value.includes('disabled'),
}))

// Specimens
const inputValue = ref<string | number>('')
const inputType = ref<InputType>('text')
const inputTypeOptions: FormOption[] = (['text', 'search', 'email', 'url', 'tel', 'password', 'number'] as const)
  .map(type => ({ label: type, value: type }))

const selectValue = ref('')
const checkboxValue = ref<string[]>([])
const chipValue = ref<string[]>([])
const fruitOptions: FormOption[] = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana' },
  { label: 'Cherry', value: 'cherry' },
  { label: 'Durian (out of stock)', value: 'durian', disabled: true },
]

// Search and filter example, on made-up posts
const posts = [
  { title: 'Building a theme module', category: 'nuxt', tags: ['scss', 'themes'] },
  { title: 'Nuxt layers in practice', category: 'nuxt', tags: ['layers'] },
  { title: 'Fluid type with clamp()', category: 'css', tags: ['scss', 'typography'] },
  { title: 'Cascade layers explained', category: 'css', tags: ['layers', 'scss'] },
]

const search = ref('')
const category = ref('')
const tags = ref<string[]>([])

const categoryOptions: FormOption[] = [
  { label: 'All', value: '' },
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'CSS', value: 'css' },
]
const tagOptions: FormOption[] = [...new Set(posts.flatMap(post => post.tags))]
  .map(tag => ({ label: tag, value: tag }))

/** Posts that match the search text, the category and every chosen tag. */
const filteredPosts = computed(() => posts.filter(post =>
  post.title.toLowerCase().includes(search.value.trim().toLowerCase())
  && (!category.value || post.category === category.value)
  && tags.value.every(tag => post.tags.includes(tag))
))
</script>
