import type { Ref } from 'vue'

/** How serious a toast is. Sets its colour and how screen readers announce it. */
export type ToastType = 'success' | 'error' | 'info' | 'warning'

/** One toast in the queue. */
export interface ToastItem {
    id: number
    type: ToastType
    message: string
    /** Time in milliseconds before the toast closes. 0 keeps it open until dismissed. */
    duration: number
    /** Show a button that closes the toast. */
    dismissible: boolean
}

/** Options for a new toast. Only the message is required. */
export type ToastOptions = Partial<Omit<ToastItem, 'id'>> & Pick<ToastItem, 'message'>

/** Options for the shorthand methods, where the method sets the message and type. */
export type ToastShorthandOptions = Omit<ToastOptions, 'message' | 'type'>

/** The API that useToast() returns. */
export interface ToastApi {
    /** The toasts on screen, oldest first. */
    toasts: Readonly<Ref<readonly ToastItem[]>>
    /** Show a toast and return its id. */
    show: (options: ToastOptions | string) => number
    success: (message: string, options?: ToastShorthandOptions) => number
    error: (message: string, options?: ToastShorthandOptions) => number
    info: (message: string, options?: ToastShorthandOptions) => number
    warning: (message: string, options?: ToastShorthandOptions) => number
    /** Close one toast. */
    dismiss: (id: number) => void
    /** Close all toasts. */
    clear: () => void
}
