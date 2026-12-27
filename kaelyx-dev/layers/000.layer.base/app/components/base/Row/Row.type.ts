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
    /** Wrap items onto new lines when they do not fit. Defaults to true. Has no effect with `columns`. */
    wrap?: boolean
    /**
     * Maximum number of items on one line. When set, the row becomes a grid of equal-width items:
     * up to this many per line, wrapping one at a time onto new lines as the row narrows past
     * `minItemWidth`. Empty cells keep their space, so items on a short last line stay the same width.
     * `justify` has no effect in this mode. Without it, items are sized by their content.
     */
    columns?: number
    /**
     * Smallest width of an item before it wraps to the next line, as a CSS length (e.g. '18rem').
     * Only used with `columns`. Defaults to `16rem`.
     */
    minItemWidth?: string
    /**
     * Only used with `columns`. When there are fewer items than columns, stretch the items to fill the
     * line instead of leaving empty columns. Defaults to false.
     */
    fill?: boolean
    /** Background colour: a theme colour (e.g. 'surface-sunken', 'primary-subtle') or a hex string. Without it, no background is set. */
    background?: Colour
}

/** Values for the `justify` prop of BaseRow. */
export type RowJustify = 'stretch' | 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
