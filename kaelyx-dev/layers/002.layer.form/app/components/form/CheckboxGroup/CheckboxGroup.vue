<template>
  <FormField v-bind="fieldProps" group>
    <div :class="['checkbox-group', { 'checkbox-group--inline': props.inline }]">
      <label
        v-for="option in props.options"
        :key="option.value"
        :class="['checkbox-group__option', { 'checkbox-group__option--disabled': option.disabled }]"
      >
        <input
          v-model="model"
          class="checkbox-group__input"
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
import type { CheckboxGroupProps } from './CheckboxGroup.type'

/**
 * Several checkboxes bound to one array of the chosen values. Renders a fieldset, so the label is the
 * legend and `disabled` turns off every option. `required` only marks the label: a native checkbox
 * group has no required check.
 */
const props = defineProps<CheckboxGroupProps>()

const model = defineModel<string[]>({ default: () => [] })

const fieldProps = useFieldProps(props)
</script>
