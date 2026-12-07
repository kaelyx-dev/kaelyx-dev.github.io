export type ActionType = 'text' | 'link' | 'primary' | 'secondary' | 'tertiary' | 'accent'

/** Browsing context for a link, as in the HTML `target` attribute. */
export type NavigationTarget = '_blank' | '_self' | '_parent' | '_top'

export type HTMLHeaderTags = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
export type HTMLParagraphTags = 'p' | 'span'
export type HTMLTextTags = HTMLHeaderTags | HTMLParagraphTags

export interface StyleProps extends Partial<TextStyleProps> {}

export interface TextStyleProps {
    font: string
    size: string
    style: string
}

export {}