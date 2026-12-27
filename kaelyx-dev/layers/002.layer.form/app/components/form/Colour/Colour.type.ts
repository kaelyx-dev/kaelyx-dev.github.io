import type { FormFieldProps } from '#layers/form/shared/types/form.types'

export interface ColourProps extends FormFieldProps {
    /** Uses the normal field layout, a full-width control under the label, instead of a swatch beside it. */
    stacked?: boolean
}
