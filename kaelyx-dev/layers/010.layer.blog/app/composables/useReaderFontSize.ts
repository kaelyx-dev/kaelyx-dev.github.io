import { computed, onMounted } from 'vue'

const STORAGE_KEY = 'blog:reader-font-size'

/** Sizes are percentages of the normal font size. */
const DEFAULT_SIZE = 100
const MIN_SIZE = 80
const MAX_SIZE = 160
const STEP = 10

const clampSize = (size: number): number => Math.min(MAX_SIZE, Math.max(MIN_SIZE, size))

const readStored = (): number => {
    try { return clampSize(Number(localStorage.getItem(STORAGE_KEY)) || DEFAULT_SIZE) } catch { return DEFAULT_SIZE }
}

const writeStored = (size: number): void => {
    try { localStorage.setItem(STORAGE_KEY, String(size)) } catch {}
}

/** The reader's font size for post content, remembered between visits. */
export const useReaderFontSize = () => {
    const size = useState<number>('blog:reader-font-size', () => DEFAULT_SIZE)

    const setSize = (value: number): void => {
        size.value = clampSize(value)
        writeStored(size.value)
    }

    onMounted(() => { size.value = readStored() })

    return {
        /** Bind to an element with the `blog-post-content` class. */
        fontSizeStyle: computed(() => ({ '--reader-font-scale': size.value / 100 })),
        increaseFontSize: () => setSize(size.value + STEP),
        decreaseFontSize: () => setSize(size.value - STEP),
        resetFontSize: () => setSize(DEFAULT_SIZE),
    }
}

export default useReaderFontSize
