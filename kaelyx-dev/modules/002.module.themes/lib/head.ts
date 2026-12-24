export interface HeadScriptOptions {
    names: string[]
    attribute: string
    storageKey: string
    fallback: string
    system: { follow: boolean, light: string, dark: string }
}

const applyTheme = ({ names, attribute, storageKey, fallback, system }: HeadScriptOptions) => {
    let theme: string | null = null
    try { theme = localStorage.getItem(storageKey) } catch {}

    if (!theme || !names.includes(theme)) {
        theme = fallback
        try {
            if (system.follow) theme = matchMedia('(prefers-color-scheme: dark)').matches ? system.dark : system.light
        } catch {}
    }
    document.documentElement.setAttribute(attribute, theme)
}

export const toHeadScript = (opts: HeadScriptOptions) => `(${applyTheme})(${JSON.stringify(opts)})`

export const toColorSchemeMeta = (schemes: string[]) =>
    [...new Set(schemes)].sort((a, b) => a === 'light' ? -1 : b === 'light' ? 1 : 0).join(' ')
