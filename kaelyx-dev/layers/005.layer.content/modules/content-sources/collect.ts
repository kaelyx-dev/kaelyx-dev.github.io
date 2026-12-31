import type { SourceCitation, SourceListEntry } from '../../shared/types/source.types'
import type { MinimarkNode } from '../content-images/resolve'
import { formatPages, formatReference, toWebUrl, type SourceDetails } from './format'

/** Tag of a parsed source shortcode, set by remark-source.mjs. */
export const SOURCE_TAG = 'content-source'
export const SOURCE_LIST_TAG = 'content-source-list'

type ElementNode = Exclude<MinimarkNode, string>
type Citation = { key: string, page: string }

export interface CollectOptions {
    /** Show `[?]` where a source was not found. */
    showMissing?: boolean
}

export interface CollectResult {
    nodes: MinimarkNode[]
    entries: SourceListEntry[]
    warnings: string[]
}

const BLOCK_TAGS = /^(?:p|ul|ol|pre|table|blockquote|h[1-6])$/

const isTag = (node: MinimarkNode | undefined, tag: string): node is ElementNode =>
    Array.isArray(node) && node[0] === tag

const childrenOf = (node: ElementNode) => node.slice(2) as MinimarkNode[]

/** Reads the frontmatter `sources`. A plain string is a link if it is a URL, or a title if not. */
export function readDefinitions(input: unknown, warn: (message: string) => void): Map<string, SourceDetails> {
    const definitions = new Map<string, SourceDetails>()
    if (input === undefined || input === null) return definitions
    if (typeof input !== 'object' || Array.isArray(input)) {
        warn('"sources" must be a list of names, each with a link or details')
        return definitions
    }

    for (const [key, value] of Object.entries(input)) {
        const details: SourceDetails = value !== null && typeof value === 'object'
            ? value
            : /^https?:/i.test(String(value)) ? { url: String(value) } : { title: String(value ?? '') }

        if (!formatReference(details).length) {
            warn(`source "${key}" is empty`)
            continue
        }
        if (details.url && !toWebUrl(details.url)) warn(`source "${key}" has a URL that cannot be linked: ${details.url}`)
        definitions.set(key, details)
    }
    return definitions
}

/**
 * Reads the shortcode's `cite` and `p`.
 *
 * Sources are separated by spaces or commas, and each can have its own page, e.g. `spec:5 history:7-9`.
 * `p` belongs to the last source, unless that source has its own page.
 */
export function parseCitations(cite: unknown, p: unknown, isDefined: (key: string) => boolean): Citation[] {
    const citations = String(cite ?? '').split(/\s+/)
        .map(token => token.replace(/^,+|,+$/g, ''))
        // Commas can be part of a URL or a page list, such as "spec:5,7"
        .flatMap(token => /^https?:/i.test(token) ? [token] : token.split(token.includes(':') ? /,(?!\d)/ : ','))
        .filter(Boolean)
        .map((token) => {
            const [, key, page] = /^([^:]+):(.+)$/.exec(token) ?? []
            return key && page && !isDefined(token) && !/^https?:/i.test(token) ? { key, page } : { key: token, page: '' }
        })

    const last = citations.at(-1)
    if (last && !last.page) last.page = String(p ?? '')
    return citations
}

/**
 * Tidies how the shortcodes sit in the page.
 *
 * - One alone in a paragraph loses that paragraph in the parser, so it is put back.
 * - The block form, `::source`, is replaced by its contents, with the numbers at the end of the last paragraph.
 */
function normalise(nodes: MinimarkNode[], needsParagraph: boolean): MinimarkNode[] {
    return nodes.flatMap((node): MinimarkNode[] => {
        if (typeof node === 'string') return [node]
        const [tag, props] = node
        const children = normalise(childrenOf(node), tag === 'blockquote')
        if (tag !== SOURCE_TAG) return [[tag, props, ...children]]

        if (children.some(child => Array.isArray(child) && BLOCK_TAGS.test(child[0]))) {
            const last = children.at(-1)
            const marker: MinimarkNode = [SOURCE_TAG, props]
            return isTag(last, 'p')
                ? [...children.slice(0, -1), [...last, marker]]
                : [...children, ['p', {}, marker]]
        }
        const source: MinimarkNode = [tag, props, ...children]
        return [needsParagraph ? ['p', {}, source] : source]
    })
}

/**
 * Numbers every source shortcode in a parsed Markdown body and builds the list of sources.
 * Sources are numbered in the order they are first cited, and keep that number when cited again.
 *
 * @param body Parsed Markdown. Not changed.
 * @param sources The `sources` value from the frontmatter.
 */
export function collectSources(body: MinimarkNode[], sources: unknown, options: CollectOptions = {}): CollectResult {
    const warnings: string[] = []
    const warn = (message: string) => {
        if (!warnings.includes(message)) warnings.push(message)
    }

    const definitions = readDefinitions(sources, warn)
    const isDefined = (key: string) => definitions.has(key)
    const entries = new Map<string, SourceListEntry>()
    const cited = new Set<string>()
    let citationCount = 0

    /** Finds the list entry for a key or URL, adding it when first cited. Matching links share an entry. */
    const findEntry = (key: string): SourceListEntry | undefined => {
        const details = definitions.get(key) ?? (toWebUrl(key) ? { url: key } : undefined)
        if (!details) return undefined
        cited.add(key)

        const url = toWebUrl(details.url)
        const isBareLink = url !== undefined && Object.keys(details).length === 1
        const match = isBareLink
            ? [...definitions].find(([, other]) => toWebUrl(other.url) === url)
            : undefined
        if (match) cited.add(match[0])

        const identity = match?.[0] ?? (isBareLink ? url : key)
        let entry = entries.get(identity)
        if (!entry) {
            const number = entries.size + 1
            entry = { number, id: `cited-source-${number}`, parts: formatReference(match?.[1] ?? details), backlinks: [] }
            entries.set(identity, entry)
        }
        return entry
    }

    const resolve = (node: ElementNode, children: MinimarkNode[]): MinimarkNode[] => {
        const { cite, p, ...props } = node[1]
        const citations = parseCitations(cite, p, isDefined)
        if (!citations.length) warn('a source shortcode has no "cite". Check there is no comma between its attributes')

        const id = `citation-${citationCount + 1}`
        const found: (SourceCitation & { number: number })[] = []
        let isMissing = !citations.length

        for (const { key, page } of citations) {
            const entry = findEntry(key)
            if (!entry) {
                warn(`source "${key}" was not found`)
                isMissing = true
                continue
            }
            const label = [entry.number, formatPages(page)].filter(Boolean).join(', ')
            if (found.some(citation => citation.label === label)) continue
            found.push({ number: entry.number, label, target: entry.id })
            if (!entry.backlinks.some(link => link.id === id)) entry.backlinks.push({ id })
        }

        const labels: SourceCitation[] = found.sort((a, b) => a.number - b.number).map(({ label, target }) => ({ label, target }))
        if (isMissing && options.showMissing) labels.push({ label: '?' })
        if (!labels.length) return children

        citationCount++
        return [[SOURCE_TAG, { ...props, id, citations: labels }, ...children]]
    }

    // Children first, as the numbers come after the text
    const visit = (nodes: MinimarkNode[]): MinimarkNode[] => nodes.flatMap((node): MinimarkNode[] => {
        if (typeof node === 'string') return [node]
        const children = visit(childrenOf(node))
        return node[0] === SOURCE_TAG ? resolve(node, children) : [[node[0], node[1], ...children]]
    })

    const nodes = visit(normalise(body, true))
    for (const key of definitions.keys()) {
        if (!cited.has(key)) warn(`source "${key}" is never cited, so it is not listed`)
    }
    return { nodes, entries: [...entries.values()], warnings }
}

/** True if any element in the body has this id. */
export const hasId = (nodes: MinimarkNode[], id: string): boolean =>
    nodes.some(node => typeof node !== 'string' && (node[1].id === id || hasId(childrenOf(node), id)))
