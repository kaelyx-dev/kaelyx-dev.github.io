import type { FormFieldProps } from '#layers/form/shared/types/form.types'

export interface FieldProps extends Omit<FormFieldProps, 'name'> {
    /**
     * Renders a fieldset with a legend instead of a div with a label, for controls made of several
     * inputs, e.g. a checkbox group. The hint and error then describe the whole fieldset.
     */
    group?: boolean
}
