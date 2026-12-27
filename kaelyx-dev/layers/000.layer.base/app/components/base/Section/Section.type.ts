import type { HTMLTextTags } from '#layers/base/shared/types/global.types'
import type { FontSize, SpaceToken } from '#layers/base/shared/types/style.types'

export interface SectionProps {
    /** Element to render as. Defaults to `section`. */
    component?: 'section' | 'div' | 'article' | 'aside' | 'header' | 'footer' | 'main'
    /**
     * Width behaviour. Defaults to `fluid`: sized by its content, with no cap.
     * `prose`, `content` and `wide` make it full width with the content centred and capped at the
     * matching key of $container-widths in tools/_layout.scss.
     */
    width?: 'fluid' | 'prose' | 'content' | 'wide'
    /** Remove the left and right padding, so the content lines up with the page edges. Defaults to false. */
    flush?: boolean
    /** Space token for the gap between children. Defaults to `m`. */
    gap?: SpaceToken
    /** Background colour: a theme colour (e.g. 'surface-sunken', 'primary-subtle') or a hex string. Without it, no background is set. */
    background?: Colour
    /** Title shown above the content, rendered with BaseText. Use the `title` slot for markup. */
    title?: string
    /** Element for the title. Defaults to `h2`. */
    titleComponent?: HTMLTextTags
    /** Font size token for the title, e.g. 'h3' or 'p1'. Without it, the size of the title element is used. */
    titleSize?: FontSize
    /** Title colour: a theme colour (e.g. 'primary', 'text-muted') or a hex string. */
    titleColour?: Colour
    /** Background colour of the title: a theme colour or a hex string. */
    titleBackground?: Colour
}
