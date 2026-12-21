import type { Ref } from 'vue'
import { useState } from '#imports'
import defaults from '#build/kv-defaults.mjs'
import { LIST_DELIMITER, readPath, toBool, toList } from './shared'

export { LIST_DELIMITER }

// The defaults currently in force. Kept in a variable rather than using the import directly, as an HMR update
// replaces them without re-running this module.
let currentDefaults: Record<string, unknown> = defaults

// The shared store, captured so an HMR update can reach it outside of a component or Nuxt context
let liveKv: Ref<Record<string, unknown>> | undefined

/**
 * Applies new defaults after a .conf file changes in dev. A key is only updated or removed while it still holds
 * its old default, so values set at runtime with assign() are kept.
 */
const applyDefaults = (next: Record<string, unknown>) => {
    const previous = currentDefaults
    currentDefaults = next
    if(!liveKv) return

    const state = liveKv.value
    for(const key of Object.keys(previous)) {
        if(!(key in next) && state[key] === previous[key]) delete state[key]
    }
    for(const [key, value] of Object.entries(next)) {
        if(!(key in state) || state[key] === previous[key]) state[key] = value
    }
}

if(import.meta.hot) {
    import.meta.hot.accept('#build/kv-defaults.mjs', mod => {
        if(mod?.default) applyDefaults(mod.default)
    })
}

export const useKv = () => {
    // useState keeps runtime assignments shared across components and carried from SSR to the client
    const kv = useState<Record<string, unknown>>('kv', () => ({ ...currentDefaults }))

    // Only the client has a single long-lived store; on the server each request gets its own
    if(import.meta.hot && import.meta.client) liveKv = kv

    const has = (key: string) => key in kv.value

    const get = <T = string>(key: string, fallback?: T): T | undefined =>
        has(key) ? kv.value[key] as T : fallback

    const getBool = (key: string, fallback = false): boolean =>
        toBool(kv.value[key]) ?? fallback

    const assign = (key: string, value: unknown) => {
        kv.value[key] = value
    }

    const getList = (key: string, fallback: string[] = []) =>
        has(key) ? toList(kv.value[key]) : fallback

    // stored joined so it reads back the same way as a value from a .conf file
    const assignList = (key: string, items: unknown[]) => {
        kv.value[key] = items.map(String).join(LIST_DELIMITER)
    }

    const appendList = (key: string, ...items: unknown[]) => {
        assignList(key, [...getList(key), ...items])
    }

    const removeFromList = (key: string, ...items: unknown[]) => {
        const remove = new Set(items.map(String))
        assignList(key, getList(key).filter(item => !remove.has(item)))
    }

    // Exact key returns its value; a prefix is rebuilt into a nested object (see readPath)
    const getFromPath = <T = unknown>(path: string, fallback?: T): T | undefined =>
        readPath(kv.value, path, fallback)

    return { kv, has, get, getBool, assign, getList, assignList, appendList, removeFromList, getFromPath }
}
