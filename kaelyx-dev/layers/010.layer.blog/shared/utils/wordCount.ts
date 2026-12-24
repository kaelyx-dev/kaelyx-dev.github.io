/** A minimark node: plain text, or [tag, props, ...children]. */
type MinimarkNode = string | [tag: string, props: Record<string, unknown>, ...children: MinimarkNode[]]

const toText = (node: MinimarkNode): string => {
    if (typeof node === 'string') return node
    const [tag, , ...children] = node
    return tag === 'style' ? '' : children.map(toText).join(' ')
}

/** Counts the words in plain text. */
export const countWords = (text: string): number => text.split(/\s+/).filter(Boolean).length

/** Counts the words in a parsed markdown body. */
export const countBodyWords = (nodes: MinimarkNode[] = []): number => countWords(nodes.map(toText).join(' '))
