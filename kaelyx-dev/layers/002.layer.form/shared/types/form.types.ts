/** One choice in a select or checkbox group. */
export interface FormOption {
    label: string
    value: string
    disabled?: boolean
}

/** Where FormField shows the hint, relative to the label and the control. */
export type FormHintPosition = 'below-control' | 'beside-label' | 'below-label'

/** Where FormField shows the label, relative to the control. */
export type FormLabelPosition = 'top' | 'bottom' | 'left' | 'right'

/**
 * Props shared by every form control. The control passes them to FormField, which renders the label,
 * hint and error and links them to the control for assistive technology.
 */
export interface FormFieldProps {
    /** Visible label text. Always required, so the control has an accessible name. */
    label: string
    /** Hides the label on screen but keeps it for screen readers, e.g. in a compact filter bar. */
    hideLabel?: boolean
    /** Where the label shows. Defaults to 'top'. Has no effect with hideLabel. */
    labelPosition?: FormLabelPosition
    /** Help text for the control. */
    hint?: string
    /** Where the hint shows. Defaults to 'below-control'. */
    hintPosition?: FormHintPosition
    /** Error message. When set, the field shows as invalid. */
    error?: string
    required?: boolean
    disabled?: boolean
    /** Id for the control. Defaults to a generated id. */
    id?: string
    /** Name for the control, used when the form is submitted natively. */
    name?: string
}

/** Bound by FormField's default slot, so a control can link itself to the label, hint and error. */
export interface FormFieldSlotProps {
    id: string
    /** Space-separated ids of the hint and error, or undefined when there are none. */
    describedBy: string | undefined
    invalid: boolean
}
