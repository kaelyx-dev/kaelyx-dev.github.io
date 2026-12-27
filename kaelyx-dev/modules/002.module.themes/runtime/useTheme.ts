import { readonly } from 'vue'
import { useState } from '#imports'
import { err, ok } from '@kaelyx/ts-kit/result'
import type { Result } from '@kaelyx/ts-kit/types'
import { themeConfig, themeNames, themes, type ThemeMeta, type ThemeName, type ThemeScheme } from '#themes'
import { resolveTheme } from './resolve'

export type ThemePreference = ThemeName | 'system'

const DARK_QUERY = '(prefers-color-scheme: dark)'

export const isThemeName = (value: unknown): value is ThemeName =>
    typeof value === 'string' && Object.hasOwn(themes, value)

export const isThemePreference = (value: unknown): value is ThemePreference =>
    value === 'system' || isThemeName(value)

const readStored = () => {
    try { return localStorage.getItem(themeConfig.storageKey) } catch { return null }
}

const writeStored = (preference: ThemePreference) => {
    try {
        if (preference === 'system') localStorage.removeItem(themeConfig.storageKey)
        else localStorage.setItem(themeConfig.storageKey, preference)
    } catch {}
}

const prefersDark = () => import.meta.client ? window.matchMedia?.(DARK_QUERY).matches : undefined

const resolve = (preference: ThemePreference) =>
    resolveTheme(preference === 'system' ? null : preference, prefersDark(), {
        names: themeNames,
        fallback: themeConfig.default,
        system: themeConfig.system,
    })

const toPreference = (stored: unknown): ThemePreference => isThemeName(stored) ? stored : 'system'

type ScopePicks = Partial<Record<ThemeScheme, ThemeName>>

/** The page scope in use, set by useThemeScope. Client only. */
let activeScope: { id: symbol, key: string } | undefined

export const scopeStorageKey = (key: string) => `${themeConfig.storageKey}:${key}`

const readPicks = (key: string): ScopePicks => {
    try { return JSON.parse(localStorage.getItem(scopeStorageKey(key)) ?? '{}') ?? {} } catch { return {} }
}

const writePick = (key: string, name: ThemeName) => {
    try {
        localStorage.setItem(scopeStorageKey(key), JSON.stringify({ ...readPicks(key), [themes[name].scheme]: name }))
    } catch {}
}

/** The theme to show: the active scope's pick for the current scheme, otherwise the site's theme. */
const resolveShown = (preference: ThemePreference) => {
    const site = resolve(preference)
    const pick = activeScope && readPicks(activeScope.key)[themes[site].scheme]
    return isThemeName(pick) ? pick : site
}

/** The site preference to keep when a scoped page picks `value`: only ever 'system' or a system theme. */
const toSitePreference = (value: ThemePreference, current: ThemePreference): ThemePreference => {
    const { light, dark } = themeConfig.system
    if (value === 'system' || value === light || value === dark) return value

    const site = themes[value].scheme === 'dark' ? dark : light
    return resolve(current) === site ? current : site
}

export const useTheme = () => {
    const preference = useState<ThemePreference>('themes:preference', () => 'system')
    const theme = useState<ThemeName>('themes:theme', () => themeConfig.default)

    const apply = (name: ThemeName) => {
        theme.value = name
        if (import.meta.client) document.documentElement.setAttribute(themeConfig.attribute, name)
    }

    const setTheme = (value: ThemePreference): Result<ThemeName, string> => {
        if (!isThemePreference(value)) {
            const message = `Unknown theme "${String(value)}". Available: system, ${themeNames.join(', ')}`
            if (import.meta.dev) console.warn(`[themes] ${message}`)
            return err(message)
        }

        const name = resolve(value)
        if (activeScope) writePick(activeScope.key, name)

        preference.value = activeScope ? toSitePreference(value, preference.value) : value
        if (import.meta.client) writeStored(preference.value)

        apply(name)
        return ok(name)
    }

    const listThemes = (): ThemeMeta[] => themeNames.map(name => themes[name])
    const getTheme = (name: ThemeName): ThemeMeta | undefined => isThemeName(name) ? themes[name] : undefined

    return {
        theme: readonly(theme),
        preference: readonly(preference),
        system: themeConfig.system,
        setTheme,
        listThemes,
        getTheme,
        isThemeName,
    }
}

/** Starts a scope and shows its remembered theme. Returns the id to leave it with. */
export const enterThemeScope = (key: string) => {
    const id = Symbol(key)
    activeScope = { id, key }

    // Read from storage, as this can run before syncTheme has filled the state
    const stored = toPreference(readStored())
    const site = toSitePreference(stored, 'system')
    if (site !== stored) {
        // A theme saved site-wide before scopes existed becomes this scope's pick
        writePick(key, resolve(stored))
        writeStored(site)
    }

    useState<ThemePreference>('themes:preference').value = site
    show(resolveShown(site))
    return id
}

/** Ends a scope and returns to the site's theme, unless another scope has already taken over. */
export const leaveThemeScope = (id: symbol) => {
    if (activeScope?.id !== id) return
    activeScope = undefined
    show(resolve(useState<ThemePreference>('themes:preference').value))
}

const show = (name: ThemeName) => {
    useState<ThemeName>('themes:theme').value = name
    document.documentElement.setAttribute(themeConfig.attribute, name)
}

export const syncTheme = () => {
    const preference = useState<ThemePreference>('themes:preference')
    const theme = useState<ThemeName>('themes:theme')

    preference.value = toPreference(readStored())

    const applied = document.documentElement.getAttribute(themeConfig.attribute)
    theme.value = isThemeName(applied) ? applied : resolveShown(preference.value)
    document.documentElement.setAttribute(themeConfig.attribute, theme.value)

    const follow = () => {
        if (preference.value !== 'system') return
        theme.value = resolveShown('system')
        document.documentElement.setAttribute(themeConfig.attribute, theme.value)
    }
    window.matchMedia?.(DARK_QUERY).addEventListener('change', follow)

    window.addEventListener('storage', (event) => {
        if (event.key !== themeConfig.storageKey) return
        preference.value = toPreference(event.newValue)
        theme.value = resolveShown(preference.value)
        document.documentElement.setAttribute(themeConfig.attribute, theme.value)
    })

    if (import.meta.dev) console.debug(`[themes] ${theme.value} (preference: ${preference.value})`)
}
