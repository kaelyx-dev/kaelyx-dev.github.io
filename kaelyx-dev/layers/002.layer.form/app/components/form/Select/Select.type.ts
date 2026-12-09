import type { FormFieldProps, FormOption } from '#layers/form/shared/types/form.types'

export interface SelectProps extends FormFieldProps {
    options: FormOption[]
    /**
     * Text for a first option with an empty value, shown while nothing is chosen. It cannot be chosen
     * again. For an option that clears a filter, e.g. 'All', add an option with value '' instead.
     */
    placeholder?: string
}
