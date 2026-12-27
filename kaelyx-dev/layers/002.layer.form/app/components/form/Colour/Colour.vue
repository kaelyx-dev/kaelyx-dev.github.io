<template>
  <FormField v-bind="fieldProps" v-slot="control" :class="{ 'field--inline': !props.stacked }">
    <input
      v-model="model"
      :class="['field__control', 'colour', { 'colour--stacked': props.stacked }]"
      :id="control.id"
      type="color"
      :name="props.name"
      :required="props.required"
      :disabled="props.disabled"
      :aria-describedby="control.describedBy"
      :aria-invalid="control.invalid || undefined"
    >
  </FormField>
</template>

<script lang="ts" setup>
import type { ColourProps } from './Colour.type'

/** A native colour picker. Shows as a square swatch with the label beside it, unless `stacked`. */
const props = defineProps<ColourProps>()

/** A hex colour, e.g. '#000000', as the native input gives it. */
const model = defineModel<string>({ default: '#000000' })

const fieldProps = useFieldProps(props)
</script>
