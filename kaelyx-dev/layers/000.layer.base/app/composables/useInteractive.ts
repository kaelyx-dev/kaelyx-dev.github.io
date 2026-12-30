/** Clipboard, download and native share helpers. Browser only: call from event handlers or onMounted. */
export const useInteractive = () => {

    /** Copies plain text. Resolves to true on success. */
    const copyToClipboard = async (text: string): Promise<boolean> => {
        try {
            await navigator.clipboard.writeText(text)
            return true
        } catch (error) {
            console.error('Failed to copy: ', error)
            return false
        }
    }

    const copyUrlToClipboard = (url?: string) => {
        return url ? copyToClipboard(url) : copyCurrentUrlToClipboard()
    }

    const copyCurrentUrlToClipboard = () => {
        return copyToClipboard(window.location.href)
    }

    /**
     * Copies a blob, e.g. a PNG. Pass a promise rather than awaiting it first, so Safari still sees the
     * click that started the copy.
     */
    const copyBlobToClipboard = async (blob: Blob | Promise<Blob>, type: string): Promise<boolean> => {
        try {
            await navigator.clipboard.write([new ClipboardItem({ [type]: blob })])
            return true
        } catch (error) {
            console.error('Failed to copy: ', error)
            return false
        }
    }

    /** Copies a PNG image. See copyBlobToClipboard for why it takes a promise. */
    const copyPngToClipboard = (png: Blob | Promise<Blob>) => copyBlobToClipboard(png, 'image/png')

    /**
     * Copies SVG markup as an image where the browser supports it, and always as text, so it can be
     * pasted into a code editor too.
     */
    const copySvgToClipboard = async (svg: string): Promise<boolean> => {
        const supports = (ClipboardItem as { supports?: (type: string) => boolean }).supports
        if (!supports?.('image/svg+xml')) return copyToClipboard(svg)

        try {
            await navigator.clipboard.write([new ClipboardItem({
                'image/svg+xml': new Blob([svg], { type: 'image/svg+xml' }),
                'text/plain': new Blob([svg], { type: 'text/plain' }),
            })])
            return true
        } catch {
            return copyToClipboard(svg)
        }
    }

    /** Saves a blob as a file through a temporary link. */
    const downloadBlob = (blob: Blob, filename: string) => {
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        link.click()
        // Revoke later, as some browsers start the download after click() returns
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    /** Saves text as a file, e.g. SVG markup with type 'image/svg+xml'. */
    const downloadText = (text: string, filename: string, type = 'text/plain') => {
        downloadBlob(new Blob([text], { type }), filename)
    }

    /** Reads a canvas into a blob, PNG by default. */
    const canvasToBlob = (canvas: HTMLCanvasElement, type = 'image/png'): Promise<Blob> => {
        return new Promise((resolve, reject) => {
            canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Canvas is empty')), type)
        })
    }

    /**
     * Opens the native share sheet, or copies the link where sharing is not available or fails.
     * Shows no message itself, so the caller can use the result to tell the user what happened.
     *
     * @returns `shared`, `cancelled` if the user closed the sheet, `copied`, or `failed`.
     */
    const nativeShare = async (shareObject: NativeShareObject): Promise<NativeShareResult> => {
        if (canNativeShare(shareObject)) {
            try {
                await navigator.share(shareObject)
                return 'shared'
            } catch (error) {
                if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
                console.error('Error occurred while sharing:', error)
            }
        }

        return await copyUrlToClipboard(shareObject.url) ? 'copied' : 'failed'
    }

    const canNativeShare = (shareObject?: NativeShareObject) => {
        return typeof navigator.share === 'function'
            && typeof navigator.canShare === 'function'
            && navigator.canShare(shareObject)
    }

    const createNativeShareObject = (partialShareObject: Partial<NativeShareObject>): NativeShareObject => {
        return {
            title: partialShareObject.title ?? document.title,
            text: partialShareObject.text ?? '',
            url: partialShareObject.url ?? window.location.href
        }
    }

    return {
        copyToClipboard,
        copyCurrentUrlToClipboard,
        copyUrlToClipboard,
        copyBlobToClipboard,
        copyPngToClipboard,
        copySvgToClipboard,

        downloadBlob,
        downloadText,
        canvasToBlob,

        createNativeShareObject,
        nativeShare,
        canNativeShare
    }
}

export default useInteractive
