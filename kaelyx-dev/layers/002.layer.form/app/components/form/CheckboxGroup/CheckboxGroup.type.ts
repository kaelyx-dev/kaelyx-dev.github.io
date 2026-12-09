import type { FormFieldProps, FormOption } from '#layers/form/shared/types/form.types'

export interface CheckboxGroupProps extends FormFieldProps {
    options: FormOption[]
    /** Lays the options out in a wrapping row instead of a column. */
    inline?: boolean
}
