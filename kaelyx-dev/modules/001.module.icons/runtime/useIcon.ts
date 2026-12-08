import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { icons, type IconName } from '#icons'

const warned = new Set<string>()

/**
 * Registered names are always lowercase (see lib/normalise.ts), so lookups are lowercased to match
 * 'Mail' or 'MAIL' as well as 'mail'.
 */
const toLookup = (value: unknown) => typeof value === 'string' ? value.toLowerCase() : ''

// narrows a string from content, kv or an API so it can be passed to useIcon / <Icon>; matching ignores case
export const isIconName = (value: unknown): value is IconName =>
    Object.hasOwn(icons, toLookup(value))

export const useIcon = (name: MaybeRefOrGetter<IconName>) => {
    const meta = computed(() => {
        const value = toValue(name)
        const lookup = toLookup(value)
        if (Object.hasOwn(icons, lookup)) return icons[lookup as IconName]

        // only reachable by forcing a string past the IconName type, so warn once per name
        if (import.meta.dev && !warned.has(value)) {
            warned.add(value)
            console.warn(`[icons] Unknown icon "${value}"`)
        }
        return undefined
    })

    const exists = computed(() => meta.value !== undefined)
    const id = computed(() => meta.value?.id)
    const href = computed(() => meta.value && `#${meta.value.id}`)
    const viewBox = computed(() => meta.value?.viewBox)

    return { exists, id, href, viewBox }
}
