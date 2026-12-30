/** Visual style of an action. Each role value maps to the theme's role colour token of the same name. */
export type ActionType =
    | 'text'
    | 'link'
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'accent'
    | 'info'
    | 'success'
    | 'warning'
    | 'danger'

/** Data for navigator.share, as built by useInteractive().createNativeShareObject. */
export type NativeShareObject = {
    title: string,
    text: string,
    url: string
}

/** What happened after useInteractive().nativeShare. */
export type NativeShareResult = 'shared' | 'cancelled' | 'copied' | 'failed'

/** Browsing context for a link, as in the HTML `target` attribute. */
export type NavigationTarget = '_blank' | '_self' | '_parent' | '_top'

/**
 * How a dropdown opens. With 'hover' it opens on hover or keyboard focus, with 'click' on a toggle button.
 * With 'both' it is 'hover' on devices with a mouse and 'click' on touch screens.
 */
export type OpensOn = 'hover' | 'click' | 'both'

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