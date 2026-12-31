import { describe, expect, it } from 'vitest'
import type { MinimarkNode } from '../content-images/resolve'
import { collectSources } from './collect'
import { formatAuthors, formatDate, formatPages, formatReference, type SourceDetails } from './format'

const source = (cite?: string, p?: string, ...children: MinimarkNode[]): MinimarkNode =>
    ['content-source', { ...(cite !== undefined && { cite }), ...(p && { p }) }, ...(children.length ? children : ['text'])]
const paragraph = (...children: MinimarkNode[]): MinimarkNode => ['p', {}, ...children]

/** Labels of every citation, in page order. */
const labels = (nodes: MinimarkNode[]): string[][] => nodes.flatMap((node) => {
    if (typeof node === 'string') return []
    const [tag, props, ...children] = node
    const own = tag === 'content-source' ? [(props.citations as { label: string }[]).map(({ label }) => label)] : []
    return [...labels(children), ...own]
})
const reference = (details: SourceDetails) => formatReference(details).map(({ text }) => text).join('')

const SOURCES = { a: 'https://a.test/', b: { title: 'B' }, c: { title: 'C' } }

describe('numbering', () => {
    it('numbers by first use and reuses numbers', () => {
        const { nodes, entries } = collectSources([paragraph(source('b'), source('a'), source('b'))], SOURCES)
        expect(labels(nodes)).toEqual([['1'], ['2'], ['1']])
        expect(entries.map(({ backlinks }) => backlinks.map(({ id }) => id))).toEqual([['citation-1', 'citation-3'], ['citation-2']])
    })

    it('sorts several sources and drops repeats', () => {
        const { nodes } = collectSources([paragraph(source('b'), source('c, a b b'))], SOURCES)
        expect(labels(nodes)).toEqual([['1'], ['1', '2', '3']])
    })

    it('finds nested sources, numbering the inner one first', () => {
        const { nodes } = collectSources([['ul', {}, ['li', {}, source('a', undefined, 'x', source('b'))]]], SOURCES)
        expect(labels(nodes)).toEqual([['1'], ['2']])
    })
})

describe('pages', () => {
    it('gives p to the last source', () => {
        expect(labels(collectSources([source('a b', '5')], SOURCES).nodes)).toEqual([['1', '2, p. 5']])
    })

    it('reads a page for each source, without adding entries', () => {
        const { nodes, entries } = collectSources([source('a:12 b:5-7'), source('a:5,9')], SOURCES)
        expect(labels(nodes)).toEqual([['1, p. 12', '2, pp. 5\u20137'], ['1, pp. 5, 9']])
        expect(entries).toHaveLength(2)
    })

    it('prefers a source\'s own page over p', () => {
        expect(labels(collectSources([source('a:3', '5')], SOURCES).nodes)).toEqual([['1, p. 3']])
    })
})

describe('links', () => {
    it('accepts a URL in the text, with commas and pages', () => {
        const { nodes, entries } = collectSources([source('https://x.test/a,b?c=1', '2')], undefined)
        expect(labels(nodes)).toEqual([['1, p. 2']])
        expect(entries[0]!.parts).toEqual([{ text: 'https://x.test/a,b?c=1', href: 'https://x.test/a,b?c=1' }])
    })

    it('shares one entry between a URL and its frontmatter source, in either order', () => {
        const sources = { full: { title: 'Full', url: 'https://x.test' } }
        for (const order of [['full', 'https://x.test/'], ['https://x.test/', 'full']]) {
            const { entries, warnings } = collectSources(order.map(cite => source(cite)), sources)
            expect(entries).toHaveLength(1)
            expect(entries[0]!.parts[0]!.text).toContain('Full')
            expect(warnings).toEqual([])
        }
    })
})

describe('problems', () => {
    it('keeps the text and warns when a source is unknown', () => {
        const { nodes, entries, warnings } = collectSources([paragraph(source('nope'))], undefined)
        expect(nodes).toEqual([['p', {}, 'text']])
        expect(entries).toEqual([])
        expect(warnings).toEqual(['source "nope" was not found'])
    })

    it('keeps the sources it can find, and marks missing ones in dev', () => {
        expect(labels(collectSources([source('nope b')], SOURCES).nodes)).toEqual([['1']])
        expect(labels(collectSources([source('nope b')], SOURCES, { showMissing: true }).nodes)).toEqual([['1', '?']])
    })

    it('does not mistake built-in object names for sources', () => {
        expect(collectSources([source('constructor')], {}).warnings).toEqual(['source "constructor" was not found'])
    })

    it('warns about a missing cite, and empty, unused and unlinkable sources', () => {
        const sources = { empty: null, unused: { title: 'U' }, bad: { title: 'Bad', url: 'javascript:alert(1)' } }
        const { entries, warnings } = collectSources([source(), source('bad')], sources)
        expect(warnings).toHaveLength(4)
        expect(entries[0]!.parts.some(({ href }) => href)).toBe(false)
    })

    it.each([['text'], [['a']], [5]])('ignores malformed frontmatter: %j', (sources) => {
        expect(collectSources(['text'], sources).warnings).toHaveLength(1)
    })
})

describe('layout', () => {
    it('puts back the paragraph around a source on its own', () => {
        expect(collectSources([source('a')], SOURCES).nodes[0]).toMatchObject(['p', {}, ['content-source', {}, 'text']])
    })

    it('puts the numbers of a block source at the end of its last paragraph', () => {
        const { nodes } = collectSources([source('a', undefined, paragraph('one'), paragraph('two'))], SOURCES)
        expect(nodes).toMatchObject([['p', {}, 'one'], ['p', {}, 'two', ['content-source', {}]]])
    })

    it('leaves pages without sources alone', () => {
        const body: MinimarkNode[] = [paragraph('text', ['strong', {}, 'bold'])]
        expect(collectSources(body, undefined)).toEqual({ nodes: body, entries: [], warnings: [] })
    })
})

describe('IEEE format', () => {
    it('formats each type', () => {
        expect(reference({ author: 'D. Winer', title: 'RSS', site: 'Board', date: '2009-03-30', url: 'https://x.test', accessed: '2026-12-30' }))
            .toBe('D. Winer, \u201cRSS,\u201d Board, Mar. 30, 2009. Accessed: Dec. 30, 2026. [Online]. Available: https://x.test')
        expect(reference({ type: 'article', author: ['A. One', 'B. Two'], title: 'T', journal: 'J', volume: 2, issue: 3, pages: '1-9', date: 2020, doi: '10.1/x' }))
            .toBe('A. One and B. Two, \u201cT,\u201d J, vol. 2, no. 3, pp. 1\u20139, 2020, doi: 10.1/x.')
        expect(reference({ type: 'book', author: 'A. One', title: 'T', edition: '2nd', publisher: 'P', date: 2020 }))
            .toBe('A. One, T, 2nd ed. P, 2020.')
    })

    it('leaves out missing details', () => {
        expect(reference({ title: 'Only' })).toBe('\u201cOnly.\u201d')
        expect(reference({ title: 'Why?', site: 'S' })).toBe('\u201cWhy?\u201d S.')
        expect(reference({ url: 'https://x.test' })).toBe('https://x.test')
        expect(reference({})).toBe('')
    })

    it('formats dates, pages and authors', () => {
        expect([formatDate('2026-06'), formatDate(2026), formatDate('n.d.'), formatDate(new Date('2026-05-01'))])
            .toEqual(['June 2026', '2026', 'n.d.', 'May 1, 2026'])
        expect([formatPages('5'), formatPages('A-1'), formatPages('5,7'), formatPages('')]).toEqual(['p. 5', 'p. A-1', 'pp. 5, 7', ''])
        expect(formatAuthors(['A', 'B', 'C'])).toBe('A, B, and C')
        expect(formatAuthors([...'ABCDEFG'])).toBe('A et al.')
    })
})
