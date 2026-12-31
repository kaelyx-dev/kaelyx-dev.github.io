const TAG = 'content-source'

/** Renames the source shortcode, as `source` is an HTML element that cannot hold text. */
export default function remarkSource() {
    const rename = (node) => {
        if (node.name === 'source' && /^(?:text|leaf|container)Component$/.test(node.type)) {
            node.name = TAG
            node.data = { ...node.data, hName: TAG }
        }
        node.children?.forEach(rename)
    }
    return rename
}
