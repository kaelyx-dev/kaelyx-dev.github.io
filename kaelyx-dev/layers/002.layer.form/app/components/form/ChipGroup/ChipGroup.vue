<template>
  <FormField v-bind="fieldProps" group>
    <div class="chip-group">
      <label
        v-for="option in props.options"
        :key="option.value"
        :class="['chip-group__chip', { 'chip-group__chip--disabled': option.disabled }]"
      >
        <input
          v-model="model"
          class="chip-group__input"
          type="checkbox"
          :name="props.name"
          :value="option.value"
          :disabled="option.disabled"
        >
        {{ option.label }}
      </label>
    </div>
  </FormField>
</template>

<script lang="ts" setup>
import type { ChipGroupProps } from './ChipGroup.type'

/**
 * Like FormCheckboxGroup, but each option is a toggle chip, e.g. for tag filters. The chips are
 * checkboxes underneath, so keyboard use, native forms and screen readers behave the same.
 */
const props = defineProps<ChipGroupProps>()

const model = defineModel<string[]>({ default: () => [] })

const fieldProps = useFieldProps(props)
</script>
