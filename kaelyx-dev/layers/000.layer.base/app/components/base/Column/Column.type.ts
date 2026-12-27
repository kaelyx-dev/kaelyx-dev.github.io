import type { SpaceToken } from '#layers/base/shared/types/style.types'

export interface ColumnProps {
    /** Element to render as. Defaults to `div`. */
    component?: 'div' | 'section' | 'ul' | 'ol' | 'nav'
    /** Horizontal alignment of items. Defaults to `stretch` (full width). */
    align?: 'stretch' | 'start' | 'center' | 'end'
    /** Space token for the gap between items. Defaults to `m`. */
    gap?: SpaceToken
    /**
     * How items share any spare height in the column. Only has an effect when the column is taller
     * than its content, for example when stretched by a BaseRow or given a fixed height.
     * Defaults to `start`, where items sit at the top. The gap still applies as the minimum space
     * between items.
     * - `stretch`: items grow to fill the height.
     * - `start`, `center`, `end`: pack items at that point in the column.
     * - `between`: first and last items touch the edges, equal space between the rest.
     * - `around`: equal space on each side of every item (half-size space at the edges).
     * - `evenly`: equal space between items and at the edges.
     */
    justify?: ColumnJustify
    /** Background colour: a theme colour (e.g. 'surface-sunken', 'primary-subtle') or a hex string. Without it, no background is set. */
    background?: Colour
}

/** Values for the `justify` prop of BaseColumn. */
export type ColumnJustify = 'stretch' | 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
