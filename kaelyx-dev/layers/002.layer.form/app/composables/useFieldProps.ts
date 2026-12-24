import { computed } from 'vue'
import type { FormFieldProps } from '#layers/form/shared/types/form.types'

/**
 * Picks the FormField props out of a control's props, so the control can pass them on with v-bind.
 * @param props The control's props.
 * @returns A computed object of FormField props.
 */
export const useFieldProps = (props: FormFieldProps) => computed<FormFieldProps>(() => ({
    label: props.label,
    hideLabel: props.hideLabel,
    labelPosition: props.labelPosition,
    hint: props.hint,
    hintPosition: props.hintPosition,
    error: props.error,
    required: props.required,
    disabled: props.disabled,
    id: props.id,
}))
