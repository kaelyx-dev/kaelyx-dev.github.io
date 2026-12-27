export interface ContentImageProps {
    /**
     * Written in Markdown as a file name in `public/images/<collection>/<post>/`, a path from `public/` starting
     * with `/`, or a full URL. The content-images module replaces it with the final path before it gets here.
     */
    src: string
    /** Describes the image for screen readers. Use an empty string if it is decorative. */
    alt?: string
    /** Display width in pixels. Set with `height` to stop the page moving as the image loads. */
    width?: number | string
    /** Display height in pixels. */
    height?: number | string
    /** Load straight away instead of when scrolled near. Use for an image at the top of a page. */
    eager?: boolean
}
