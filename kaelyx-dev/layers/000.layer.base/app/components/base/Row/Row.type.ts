import type { SpaceToken } from '../../../../shared/types/style.types'

export interface RowProps {
    /** Element to render as. Defaults to `div`. */
    component?: 'div' | 'section' | 'ul' | 'ol' | 'nav'
    /** Vertical alignment of items on the same line. Defaults to `stretch` (equal height). */
    align?: 'stretch' | 'start' | 'center' | 'end'
    /** Space token for the gap between items, in both directions. Defaults to `m`. */
    gap?: SpaceToken
}
