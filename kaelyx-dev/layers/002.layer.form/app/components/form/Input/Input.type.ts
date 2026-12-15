import type { FormFieldProps } from '#layers/form/shared/types/form.types'

/** Text-like input types. Checkboxes and radios have their own components. */
export type InputType = 'text' | 'search' | 'email' | 'url' | 'tel' | 'password' | 'number'

/**
 * Native limits for an input, bound straight onto it. Each one only applies to the input types the
 * browser supports it on, e.g. min and max for numbers, minlength and pattern for text.
 */
export interface InputConstraints {
    min?: number | string
    max?: number | string
    /** A number, or 'any' to allow any decimal. */
    step?: number | 'any'
    minlength?: number
    maxlength?: number
    pattern?: string
}

export interface InputProps extends FormFieldProps {
    /** Defaults to 'text'. */
    type?: InputType
    placeholder?: string
    /** As the HTML autocomplete attribute, e.g. 'email' or 'off'. */
    autocomplete?: string
    /** Native limits such as min, max and maxlength, e.g. `{ min: 0, max: 16 }`. */
    constraints?: InputConstraints
}
