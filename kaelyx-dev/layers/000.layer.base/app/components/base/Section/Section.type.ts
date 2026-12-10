import type { SpaceToken } from '#layers/base/shared/types/style.types'

export interface SectionProps {
    /** Element to render as. Defaults to `section`. */
    component?: 'section' | 'div' | 'article' | 'aside' | 'header' | 'footer' | 'main'
    /**
     * Width behaviour. Defaults to `fluid`: sized by its content, with no cap.
     * `prose`, `content` and `wide` make it full width with the content centred and capped at the
     * matching key of $container-widths in tools/_layout.scss.
     */
    width?: 'fluid' | 'prose' | 'content' | 'wide'
    /** Space token for the gap between children. Defaults to `m`. */
    gap?: SpaceToken
    /** Background colour: a theme colour (e.g. 'surface-sunken', 'primary-subtle') or a hex string. Without it, no background is set. */
    background?: Colour
}
