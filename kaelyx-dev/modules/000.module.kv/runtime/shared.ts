/**
 * Pure helpers shared by the app (useKv) and server (useServerKv) readers.
 * Nothing in here may depend on Nuxt or Nitro, so it can be bundled into either.
 */

/** Separator for list values. ';' can't be used as parseConf treats it as the start of an inline comment. */
export const LIST_DELIMITER = ','

// Values accepted by toBool, compared case-insensitively
const TRUE_VALUES = new Set(['true', '1', 'yes', 'on'])
const FALSE_VALUES = new Set(['false', '0', 'no', 'off'])

/**
 * Reads a list from a .conf style value, split on LIST_DELIMITER with blank items dropped.
 * @param value An array (returned as strings) or a delimited string.
 */
export const toList = (value: unknown): string[] => {
    if(Array.isArray(value)) return value.map(String)
    if(value === undefined || value === null) return []

    return String(value)
        .split(LIST_DELIMITER)
        .map(item => item.trim())
        .filter(Boolean)
}

/**
 * Reads a boolean from a .conf style value. Returns undefined when the value is missing or not recognised.
 */
export const toBool = (value: unknown): boolean | undefined => {
    if(typeof value === 'boolean') return value
    if(value === undefined || value === null) return undefined

    const normalised = String(value).trim().toLowerCase()
    if(TRUE_VALUES.has(normalised)) return true
    if(FALSE_VALUES.has(normalised)) return false
    return undefined
}

/**
 * Keys are stored flat ('navigation.entry.test.path'), so an exact key returns its value and a prefix like
 * 'navigation.entry' is rebuilt into a nested object from every key beneath it.
 * @param store The flat key/value store to read from.
 * @param path An exact key or a key prefix.
 * @param fallback Returned when no key matches.
 */
export const readPath = <T = unknown>(store: Record<string, unknown>, path: string, fallback?: T): T | undefined => {
    if(path in store) return store[path] as T

    const prefix = `${path}.`
    const result: Record<string, unknown> = {}
    let found = false

    for(const [key, value] of Object.entries(store)) {
        if(!key.startsWith(prefix)) continue
        found = true

        const parts = key.slice(prefix.length).split('.')
        const last = parts.pop()!
        let node = result
        for(const part of parts) {
            // a key can be both a value and a parent (a.b = x, a.b.c = y); the parent wins
            if(typeof node[part] !== 'object' || node[part] === null) node[part] = {}
            node = node[part] as Record<string, unknown>
        }
        if(typeof node[last] !== 'object' || node[last] === null) node[last] = value
    }

    return found ? result as T : fallback
}
