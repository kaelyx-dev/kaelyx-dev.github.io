import defaults from '#kv-defaults'
import { readPath, toBool, toList } from '../shared'

/**
 * Read-only access to the key/value store from Nitro server code (routes, API handlers, plugins).
 * Holds the values from every .conf file and kv option, as merged at build time. Values set in the app
 * with useKv().assign() are per-request app state and are not visible here.
 *
 * @example
 * const kv = useServerKv()
 * const siteUrl = kv.get('site.url', 'https://example.com')
 */
export const useServerKv = () => {
    const store = defaults as Readonly<Record<string, unknown>>

    const has = (key: string) => key in store

    const get = <T = string>(key: string, fallback?: T): T | undefined =>
        has(key) ? store[key] as T : fallback

    const getBool = (key: string, fallback = false): boolean =>
        toBool(store[key]) ?? fallback

    const getList = (key: string, fallback: string[] = []) =>
        has(key) ? toList(store[key]) : fallback

    const getFromPath = <T = unknown>(path: string, fallback?: T): T | undefined =>
        readPath(store, path, fallback)

    return { kv: store, has, get, getBool, getList, getFromPath }
}
