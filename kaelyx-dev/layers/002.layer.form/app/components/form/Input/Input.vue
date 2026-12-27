<template>
  <FormField v-bind="fieldProps" v-slot="control">
    <input
      v-bind="props.constraints"
      v-model="model"
      :class="['field__control', 'input', `input--${props.type}`]"
      :id="control.id"
      :type="props.type"
      :name="props.name"
      :placeholder="props.placeholder"
      :autocomplete="props.autocomplete"
      :required="props.required"
      :disabled="props.disabled"
      :aria-describedby="control.describedBy"
      :aria-invalid="control.invalid || undefined"
    >
  </FormField>
</template>

<script lang="ts" setup>
import type { InputProps } from './Input.type'

const props = withDefaults(defineProps<InputProps>(), {
  type: 'text',
})

/** Vue casts the value to a number when the type is 'number'. */
const model = defineModel<string | number>({ default: '' })

const fieldProps = useFieldProps(props)
</script>
