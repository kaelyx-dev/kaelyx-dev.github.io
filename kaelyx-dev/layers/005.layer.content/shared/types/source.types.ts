/** One number in a citation, e.g. `[1, p. 5]`. */
export interface SourceCitation {
    /** Text shown between the brackets, e.g. `1, p. 5`. A `?` marks a source that was not found, in dev only. */
    label: string
    /** Id of the entry in the source list. Not set when the source was not found. */
    target?: string
}

/** A piece of a formatted reference. */
export interface ReferencePart {
    text: string
    italic?: boolean
    href?: string
}

/** One entry in the source list. */
export interface SourceListEntry {
    number: number
    id: string
    parts: ReferencePart[]
    /** Places in the page that cite this source. */
    backlinks: { id: string }[]
}
