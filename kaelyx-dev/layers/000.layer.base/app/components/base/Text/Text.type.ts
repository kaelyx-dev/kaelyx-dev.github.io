import type { FontSize } from '#layers/base/shared/types/style.types'

export interface TextProps {
    component?: HTMLTextTags
    text?: string
    /** Text colour: a theme colour (e.g. 'primary', 'surface-sunken', 'danger-text') or a hex string. */
    colour?: Colour
    /** Background colour: a theme colour (e.g. 'surface-sunken', 'primary-subtle') or a hex string. Without it, no background is set. */
    background?: Colour
    /** Font size token, e.g. 'h3' or 'p1'. Independent of the component tag. Without it, the size is inherited. */
    fontSize?: FontSize
}
