const TAG = 'content-image'

export default function remarkImage() {
    const rename = (node) => {
        if (node.name === 'image' && /^(?:text|leaf|container)Component$/.test(node.type)) {
            node.name = TAG
            node.data = { ...node.data, hName: TAG }
        }
        node.children?.forEach(rename)
    }
    return rename
}
