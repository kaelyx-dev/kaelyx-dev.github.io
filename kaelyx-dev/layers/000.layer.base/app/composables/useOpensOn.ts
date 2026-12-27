import type { OpensOn } from '#layers/base/shared/types/global.types'

/** True where the main pointer can hover, i.e. a mouse rather than a touch screen. */
const HOVER_QUERY = '(hover: hover) and (pointer: fine)'

/**
 * Resolves an OpensOn value to the mode in use on this device. 'both' becomes 'hover' with a mouse and
 * 'click' on touch screens. The server cannot tell which, so 'both' resolves to 'click' until mounted,
 * and it updates if the device changes, e.g. a mouse plugged into a tablet.
 */
export const useOpensOn = (opensOn: MaybeRefOrGetter<OpensOn>) => {
    const canHover = ref(false)
    let query: MediaQueryList | undefined
    const update = () => { canHover.value = query?.matches ?? false }

    onMounted(() => {
        query = window.matchMedia(HOVER_QUERY)
        update()
        query.addEventListener('change', update)
    })
    onBeforeUnmount(() => query?.removeEventListener('change', update))

    return computed<Exclude<OpensOn, 'both'>>(() => {
        const value = toValue(opensOn)
        return value === 'both' ? (canHover.value ? 'hover' : 'click') : value
    })
}
