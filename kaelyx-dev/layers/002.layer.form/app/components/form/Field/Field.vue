<template>
  <component
    :is="props.group ? 'fieldset' : 'div'"
    :class="classes"
    :disabled="props.group && props.disabled ? true : undefined"
    :aria-describedby="props.group ? describedBy : undefined"
  >
    <component
      :is="props.group ? 'legend' : 'label'"
      :class="['field__label', { 'field__label--hidden': props.hideLabel }]"
      :for="props.group ? undefined : id"
    >
      {{ props.label }}<span v-if="props.required" class="field__required" aria-hidden="true"> *</span>
    </component>
    <p v-if="props.hint && !hintBelowControl" :id="hintId" class="field__hint">{{ props.hint }}</p>
    <slot v-bind="control" />
    <p v-if="props.hint && hintBelowControl" :id="hintId" class="field__hint">{{ props.hint }}</p>
    <p v-if="props.error" :id="errorId" class="field__error">{{ props.error }}</p>
  </component>
</template>

<script lang="ts" setup>
import { computed, useId } from 'vue'
import type { FieldProps } from './Field.type'
import type { FormFieldSlotProps } from '#layers/form/shared/types/form.types'

const props = withDefaults(defineProps<FieldProps>(), {
  hintPosition: 'below-control',
  labelPosition: 'top',
})

const hintBelowControl = computed(() => props.hintPosition === 'below-control')

const generatedId = useId()
const id = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${id.value}-hint`)
const errorId = computed(() => `${id.value}-error`)

/** Ids of the hint and error that exist, for aria-describedby. */
const describedBy = computed(() => {
  const ids = [props.hint && hintId.value, props.error && errorId.value].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
})

const control = computed<FormFieldSlotProps>(() => ({
  id: id.value,
  describedBy: describedBy.value,
  invalid: !!props.error,
}))

const classes = computed(() => [
  'field',
  `field--hint-${props.hintPosition}`,
  // A hidden label takes no space, so it needs no layout
  !props.hideLabel && `field--label-${props.labelPosition}`,
  {
    'field--invalid': props.error,
    'field--disabled': props.disabled,
    'field--required': props.required,
  }
])
</script>
