import type { SpaceToken } from '#layers/base/shared/types/style.types'

export interface RowProps {
    /** Element to render as. Defaults to `div`. */
    component?: 'div' | 'section' | 'ul' | 'ol' | 'nav'
    /** Vertical alignment of items on the same line. Defaults to `stretch` (equal height). */
    align?: 'stretch' | 'start' | 'center' | 'end'
    /** Space token for the gap between items, in both directions. Defaults to `m`. */
    gap?: SpaceToken
    /**
     * How items share the space left on each line. Defaults to `stretch`, where items grow to fill it.
     * Any other value stops items growing and distributes the space instead. The gap still applies as
     * the minimum space between items.
     * - `start`, `center`, `end`: pack items at that point on the line.
     * - `between`: first and last items touch the edges, equal space between the rest.
     * - `around`: equal space on each side of every item (half-size space at the edges).
     * - `evenly`: equal space between items and at the edges.
     */
    justify?: RowJustify
    /** Background colour: a theme colour (e.g. 'surface-sunken', 'primary-subtle') or a hex string. Without it, no background is set. */
    background?: Colour
}

/** Values for the `justify` prop of BaseRow. */
export type RowJustify = 'stretch' | 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
