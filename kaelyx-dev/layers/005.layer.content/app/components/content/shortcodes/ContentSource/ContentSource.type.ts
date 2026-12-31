import type { SourceCitation } from '#layers/content/shared/types/source.types'

/** Set by the content-sources module, which replaces the `cite` and `p` written in Markdown. */
export interface ContentSourceProps {
    /** Lets the source list link back to this place. */
    id: string
    citations: SourceCitation[]
}
