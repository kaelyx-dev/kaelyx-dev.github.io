<template>
  <FormField v-bind="fieldProps" v-slot="control">
    <select
      v-model="model"
      :class="['field__control', 'select', { 'select--empty': model === '' }]"
      :id="control.id"
      :name="props.name"
      :required="props.required"
      :disabled="props.disabled"
      :aria-describedby="control.describedBy"
      :aria-invalid="control.invalid || undefined"
    >
      <option v-if="props.placeholder" value="" disabled>{{ props.placeholder }}</option>
      <option
        v-for="option in props.options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>
  </FormField>
</template>

<script lang="ts" setup>
import type { SelectProps } from './Select.type'

const props = defineProps<SelectProps>()

const model = defineModel<string>({ default: '' })

const fieldProps = useFieldProps(props)
</script>
