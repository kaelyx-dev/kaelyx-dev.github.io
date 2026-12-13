import { readonly } from 'vue'
import { useState } from '#imports'
import type { ToastApi, ToastItem, ToastOptions, ToastShorthandOptions, ToastType } from './Toast.types'

/** Values for any option that a new toast does not set. */
const DEFAULTS: Omit<ToastItem, 'id' | 'message'> = {
    type: 'info',
    duration: 3000,
    dismissible: true,
}

/**
 * Show and dismiss toasts. The queue is in useState, so each server request has its own queue and the
 * client continues from the server state after hydration. Render <ToastHost /> once to show the toasts.
 */
export const useToast = (): ToastApi => {
    const toasts = useState<ToastItem[]>('toast:queue', () => [])
    const lastId = useState('toast:last-id', () => 0)

    const show = (options: ToastOptions | string): number => {
        const given = typeof options === 'string' ? { message: options } : options
        const toast: ToastItem = { ...DEFAULTS, ...given, id: ++lastId.value }
        toasts.value = [...toasts.value, toast]
        return toast.id
    }

    const shorthand = (type: ToastType) =>
        (message: string, options: ToastShorthandOptions = {}) => show({ ...options, message, type })

    const dismiss = (id: number) => {
        toasts.value = toasts.value.filter(toast => toast.id !== id)
    }

    const clear = () => {
        toasts.value = []
    }

    return {
        toasts: readonly(toasts),
        show,
        success: shorthand('success'),
        error: shorthand('error'),
        info: shorthand('info'),
        warning: shorthand('warning'),
        dismiss,
        clear,
    }
}

export default useToast
