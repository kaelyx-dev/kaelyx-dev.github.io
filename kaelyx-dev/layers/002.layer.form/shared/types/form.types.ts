/** One choice in a select or checkbox group. */
export interface FormOption {
    label: string
    value: string
    disabled?: boolean
}

/**
 * Props shared by every form control. The control passes them to FormField, which renders the label,
 * hint and error and links them to the control for assistive technology.
 */
export interface FormFieldProps {
    /** Visible label text. Always required, so the control has an accessible name. */
    label: string
    /** Hides the label on screen but keeps it for screen readers, e.g. in a compact filter bar. */
    hideLabel?: boolean
    /** Help text shown under the label. */
    hint?: string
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
