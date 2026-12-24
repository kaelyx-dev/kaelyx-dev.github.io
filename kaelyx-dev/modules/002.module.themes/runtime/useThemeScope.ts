import { onBeforeUnmount, onMounted } from 'vue'
import { useHead } from '#imports'
import { themeConfig, themeNames, themes, type ThemeScheme } from '#themes'
import { enterThemeScope, leaveThemeScope, scopeStorageKey } from './useTheme'

/**
 * Applies the scope's remembered theme before first paint. Runs in the browser as an inline script,
 * so it must be self-contained: use only its parameters and browser globals.
 */
const applyScopedTheme = (attribute: string, storageKey: string, schemes: Record<string, ThemeScheme>) => {
    try {
        const root = globalThis.document.documentElement
        const siteScheme = schemes[root.getAttribute(attribute) ?? '']
        const picks = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
        const pick = siteScheme && picks[siteScheme]
        if (schemes[pick]) root.setAttribute(attribute, pick)
    } catch {
        // Storage is blocked or invalid, so keep the site's theme
    }
}

const toScopeScript = (key: string) => {
    const schemes = Object.fromEntries(themeNames.map(name => [name, themes[name].scheme]))
    const args = [themeConfig.attribute, scopeStorageKey(key), schemes].map(arg => JSON.stringify(arg))
    return `(${applyScopedTheme})(${args.join(', ')})`
}

/**
 * Remembers themes picked on this page separately, one per scheme. Leaving returns to the site's
 * light or dark theme; coming back restores the pick for whichever scheme is active.
 * @param key Names the scope. Pages with the same key share their picks.
 */
export const useThemeScope = (key: string) => {
    if (import.meta.server) {
        useHead({ script: [{ innerHTML: toScopeScript(key) }] })
        return
    }

    let scope: symbol | undefined
    onMounted(() => { scope = enterThemeScope(key) })
    onBeforeUnmount(() => { if (scope) leaveThemeScope(scope) })
}
