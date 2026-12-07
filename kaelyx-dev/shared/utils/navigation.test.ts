import { describe, expect, it, vi } from 'vitest'
import type { NavigationNode, NavigationSource } from '../types/page-meta.types'
import { buildNavigationTree } from './navigation'

const source = (id: string, extra: Partial<NavigationSource> = {}): NavigationSource =>
    ({ id, name: id, path: `/${id.toLowerCase()}`, visible: {}, ...extra })

/** Reduces a tree to IDs, so assertions show the shape only. */
type Shape = string | [string, Shape[]]
const shape = (nodes: NavigationNode[]): Shape[] =>
    nodes.map(node => node.children.length ? [node.id, shape(node.children)] : node.id)

describe('buildNavigationTree', () => {
    it('only returns sources flagged for the location', () => {
        const tree = buildNavigationTree([
            source('Home', { visible: { header: true } }),
            source('Legal', { visible: { footer: true } }),
            source('Hidden'),
        ], 'header')
        expect(shape(tree)).toEqual(['Home'])
    })

    it('puts children under their parent and lets them follow its visibility', () => {
        const tree = buildNavigationTree([
            source('Services', { path: undefined, visible: { header: true } }),
            source('Design', { parent: 'Services' }),
            source('Build', { parent: 'Services' }),
            source('Hosting', { parent: 'Build' }),
        ], 'header')
        expect(shape(tree)).toEqual([['Services', ['Design', ['Build', ['Hosting']]]]])
    })

    it('hides a whole branch below an explicit false', () => {
        const tree = buildNavigationTree([
            source('Services', { visible: { header: true } }),
            source('Build', { parent: 'Services', visible: { header: false } }),
            source('Hosting', { parent: 'Build' }),
        ], 'header')
        expect(shape(tree)).toEqual(['Services'])
    })

    it('makes an explicitly shown child top-level when its parent is not shown', () => {
        const tree = buildNavigationTree([
            source('Dev', { visible: { header: true } }),
            source('KV Tools', { parent: 'Dev', visible: { dev: true } }),
        ], 'dev')
        expect(shape(tree)).toEqual(['KV Tools'])
    })

    it('sorts every level by order, with unordered nodes last', () => {
        const tree = buildNavigationTree([
            source('B', { order: 2, visible: { header: true } }),
            source('None', { visible: { header: true } }),
            source('A', { order: 1, visible: { header: true } }),
            source('A2', { parent: 'A', order: 2 }),
            source('A1', { parent: 'A', order: 1 }),
        ], 'header')
        expect(shape(tree)).toEqual([['A', ['A1', 'A2']], 'B', 'None'])
    })

    it('keeps group headings without a path and drops the visible flags', () => {
        const [group] = buildNavigationTree([source('Services', { path: undefined, visible: { header: true } })], 'header')
        expect(group).toEqual({ id: 'Services', name: 'Services', path: undefined, children: [] })
    })

    it('treats a node whose parent does not exist as top-level, and warns', () => {
        const onWarn = vi.fn()
        const tree = buildNavigationTree([source('Orphan', { parent: 'Missing', visible: { header: true } })], 'header', onWarn)
        expect(shape(tree)).toEqual(['Orphan'])
        expect(onWarn).toHaveBeenCalledWith(expect.stringContaining('"Missing"'))
    })

    it('drops nodes in a parent loop, and warns', () => {
        const onWarn = vi.fn()
        const tree = buildNavigationTree([
            source('A', { parent: 'B', visible: { header: true } }),
            source('B', { parent: 'A', visible: { header: true } }),
            source('C', { visible: { header: true } }),
        ], 'header', onWarn)
        expect(shape(tree)).toEqual(['C'])
        expect(onWarn).toHaveBeenCalledTimes(2)
    })

    it('keeps the first source when IDs clash, and warns', () => {
        const onWarn = vi.fn()
        const tree = buildNavigationTree([
            source('Blog', { path: '/blog', visible: { header: true } }),
            source('Blog', { path: '/other', visible: { header: true } }),
        ], 'header', onWarn)
        expect(tree.map(node => node.path)).toEqual(['/blog'])
        expect(onWarn).toHaveBeenCalledOnce()
    })
})
