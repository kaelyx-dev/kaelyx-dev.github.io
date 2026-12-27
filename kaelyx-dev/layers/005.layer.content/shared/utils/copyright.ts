/** Symbol at the start of every copyright line. */
export const COPYRIGHT_SYMBOL = '©'

/** Name used when site.copyright.name is not set. */
export const DEFAULT_COPYRIGHT_NAME = 'Kaelyx'

export interface CopyrightTextOptions {
    /** Year to show. The current year is used when missing or blank. */
    year?: string | number
    /** Copyright holder. DEFAULT_COPYRIGHT_NAME is used when missing or blank. */
    name?: string
}

/**
 * Builds the site copyright line, for example '© 2026 Kaelyx.'.
 * Pure, so the app (useContent) and server code (the RSS feed) share one format.
 */
export const formatCopyrightText = ({ year, name }: CopyrightTextOptions = {}): string => {
    const shownYear = String(year ?? '').trim() || String(new Date().getFullYear())
    const shownName = name?.trim() || DEFAULT_COPYRIGHT_NAME
    return `${COPYRIGHT_SYMBOL} ${shownYear} ${shownName}.`
}
