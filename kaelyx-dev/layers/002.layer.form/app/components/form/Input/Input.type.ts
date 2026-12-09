import type { FormFieldProps } from '#layers/form/shared/types/form.types'

/** Text-like input types. Checkboxes and radios have their own components. */
export type InputType = 'text' | 'search' | 'email' | 'url' | 'tel' | 'password' | 'number'

export interface InputProps extends FormFieldProps {
    /** Defaults to 'text'. */
    type?: InputType
    placeholder?: string
    /** As the HTML autocomplete attribute, e.g. 'email' or 'off'. */
    autocomplete?: string
}
