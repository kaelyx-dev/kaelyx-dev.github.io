export interface ContentBlockProps {
    /** Path of the entry within `content/site/`, without the extension, e.g. `welcome` or `about/intro`. */
    slug: string
    /** Element that wraps the rendered content. Defaults to `div`. */
    tag?: string
    /** Apply the `.prose` reading styles to the rendered Markdown. Defaults to `true`. */
    prose?: boolean
}
