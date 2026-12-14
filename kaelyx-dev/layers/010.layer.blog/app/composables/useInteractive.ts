export const useInteractive = () => {

    const copyToClipboard = (text: string) => {
        try {
            navigator.clipboard.writeText(text)
        } catch (error) {
            console.error('Failed to copy: ', error)
        }
    }
    
    const copyUrlToClipboard = (url?: string) => {
        if(url) copyToClipboard(url)
        else copyCurrentUrlToClipboard()
    }

    const copyCurrentUrlToClipboard = () => {
        copyToClipboard(window.location.href)
    }

    const nativeShare = (shareObject: NativeShareObject, failoverToClipboard: boolean = true) => {
        if (canNativeShare(shareObject)) {
            try {
                navigator.share(shareObject)
                return
            } catch (error) {
                console.error('Error occurred while sharing:', error)
            }
        }
        
        if (failoverToClipboard) {
            if (shareObject.url) copyToClipboard(shareObject.url)
            else copyCurrentUrlToClipboard()
            useToast().info('Link copied to clipboard.', { duration: 5000 })
        } else {
            alert('Sharing is not supported on this device. Please copy the link manually. Apologies for the inconvenience.')
        }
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
        
        createNativeShareObject,
        nativeShare,
        canNativeShare
    }
}

export default useInteractive