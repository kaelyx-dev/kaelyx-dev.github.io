import type { ReferencePart } from '../../shared/types/source.types'

/** A source as written in frontmatter. Every field is optional. */
export interface SourceDetails {
    /** Defaults to `website`. */
    type?: 'website' | 'article' | 'book'
    /** Written as it should appear, e.g. `J. Smith`. Use a list for several authors. */
    author?: string | string[]
    title?: string
    /** Website name. */
    site?: string
    /** Journal or magazine name, for articles. */
    journal?: string
    volume?: string | number
    issue?: string | number
    /** Page range of a whole article. For the page being cited, use `p` on the shortcode. */
    pages?: string | number
    /** Book edition, e.g. `2nd`. */
    edition?: string
    publisher?: string
    /** `2026`, `2026-12` or `2026-12-30`. Anything else is shown as written. */
    date?: string | number | Date
    accessed?: string | number | Date
    doi?: string
    url?: string
}

const MONTHS = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.']

const toText = (value: unknown): string => value === undefined || value === null ? '' : String(value).trim()

/** Returns a normalised http(s) URL, or undefined if the value is not one. */
export function toWebUrl(value: unknown): string | undefined {
    const text = toText(value)
    if (!/^https?:\/\//i.test(text)) return undefined
    try {
        return new URL(text).href
    }
    catch {
        return undefined
    }
}

/** Formats a date the IEEE way, e.g. `Dec. 30, 2026`. */
export function formatDate(value: SourceDetails['date']): string {
    const text = value instanceof Date ? value.toISOString() : toText(value)
    const [, year, month, day] = /^(\d{4})-(\d{2})(?:-(\d{2})(?:T.*)?)?$/.exec(text) ?? []
    const name = MONTHS[Number(month) - 1]
    if (!name) return text
    return day ? `${name} ${Number(day)}, ${year}` : `${name} ${year}`
}

/** Formats page numbers, e.g. `p. 5`, `pp. 5-7` (with an en dash) or `pp. 5, 9`. */
export function formatPages(value: unknown): string {
    const pages = toText(value).replace(/(\d)\s*-+\s*(\d)/g, '$1\u2013$2').replace(/\s*,\s*/g, ', ')
    if (!pages) return ''
    return `${/\d\u2013\d|,/.test(pages) ? 'pp.' : 'p.'} ${pages}`
}

/** Joins authors the IEEE way. More than six become the first author and `et al.` */
export function formatAuthors(value: SourceDetails['author']): string {
    const authors = (Array.isArray(value) ? value : [value]).map(toText).filter(Boolean)
    if (authors.length > 6) return `${authors[0]} et al.`
    if (authors.length < 3) return authors.join(' and ')
    return `${authors.slice(0, -1).join(', ')}, and ${authors.at(-1)}`
}

/**
 * Formats a source as an IEEE reference, leaving out any details that are missing.
 * A source with only a URL is shown as just that link.
 */
export function formatReference(source: SourceDetails): ReferencePart[] {
    const title = toText(source.title)
    const url = toText(source.url)
    const doi = toText(source.doi).replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, '')
    const isBook = source.type === 'book'
    const isArticle = source.type === 'article'
    const edition = toText(source.edition).replace(/\s*ed(?:\.|ition)?$/i, '')
    const numbered = (label: string, value: unknown) => toText(value) && `${label} ${toText(value)}`

    // Quoted titles hold their own comma, so they are added separately from the other details
    const container = toText(isArticle ? source.journal ?? source.site : source.site)
    const details: (ReferencePart & { quoted?: boolean })[] = [
        { text: formatAuthors(source.author) },
        isBook ? { text: title, italic: true } : { text: title, quoted: true },
        { text: isBook && edition ? `${edition} ed.` : '' },
        { text: isBook ? '' : container, italic: true },
        { text: isArticle ? numbered('vol.', source.volume) : '' },
        { text: isArticle ? numbered('no.', source.issue) : '' },
        { text: isArticle ? formatPages(source.pages) : '' },
        { text: toText(source.publisher) },
        { text: formatDate(source.date) },
        { text: doi && `doi: ${doi}`, href: doi ? `https://doi.org/${encodeURI(doi)}` : undefined },
    ].filter(part => part.text)

    const parts: ReferencePart[] = []
    details.forEach(({ quoted, ...part }, index) => {
        const isLast = index === details.length - 1
        const endsItself = /[?!]$/.test(part.text)
        if (quoted) {
            parts.push({ text: `\u201c${part.text}${endsItself ? '' : isLast ? '.' : ','}\u201d${isLast ? '' : ' '}` })
            return
        }
        parts.push(part)
        // An edition ends its own sentence, and names such as "et al." already have their full stop
        const end = isLast ? (/[.?!]$/.test(part.text) ? '' : '.') : (part.text === `${edition} ed.` ? ' ' : ', ')
        if (end) parts.push({ text: end })
    })

    if (!url) return parts
    const link: ReferencePart = { text: url, href: toWebUrl(url) }
    const accessed = formatDate(source.accessed)
    if (!details.length && !accessed) return [link]
    return [
        ...parts,
        { text: `${details.length ? ' ' : ''}${accessed ? `Accessed: ${accessed}. ` : ''}[Online]. Available: ` },
        link,
    ]
}
