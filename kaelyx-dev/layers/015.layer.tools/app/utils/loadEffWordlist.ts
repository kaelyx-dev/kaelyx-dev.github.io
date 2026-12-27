// Only the hashed asset URL is bundled; the file itself is fetched on first call
import wordlistUrl from '../assets/wordlists/eff_large_wordlist.txt.gz?url'

/** Gzip magic bytes, used to detect a server that has already decompressed the file. */
const GZIP_MAGIC = [0x1f, 0x8b]

let cached: Promise<string[]> | null = null

/**
 * Loads the EFF large wordlist (7776 words, CC BY 3.0 US) once and caches it. Client only.
 *
 * @returns The words, in dice-roll order.
 */
export function loadEffWordlist(): Promise<string[]> {
  if (!import.meta.client) return Promise.reject(new Error('loadEffWordlist is client only'))

  cached ??= fetchWordlist().catch((error) => {
    cached = null
    throw error
  })
  return cached
}

async function fetchWordlist(): Promise<string[]> {
  const response = await fetch(wordlistUrl)
  if (!response.ok) throw new Error(`Wordlist request failed: ${response.status}`)

  const bytes = new Uint8Array(await response.arrayBuffer())
  const gzipped = GZIP_MAGIC.every((byte, i) => bytes[i] === byte)
  const text = gzipped
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
    : new TextDecoder().decode(bytes)

  return text.split('\n').filter(Boolean)
}
