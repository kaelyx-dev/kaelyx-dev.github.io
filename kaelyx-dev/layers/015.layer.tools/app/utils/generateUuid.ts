export type UuidVersion = 'v4' | 'v7'

/** Formats 16 bytes as a lower-case, hyphenated UUID string. */
function formatUuid(bytes: Uint8Array): string {
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

/** Returns a random (version 4) UUID, per RFC 9562. */
export function uuidV4(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  return formatUuid(bytes)
}

/** Returns a time-ordered (version 7) UUID, per RFC 9562: a 48-bit Unix ms timestamp then random bits. */
export function uuidV7(timestamp: number = Date.now()): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  // 48-bit timestamp exceeds 32-bit bitwise ops, so split it by division
  const high = Math.floor(timestamp / 2 ** 16)
  const low = timestamp % 2 ** 16
  bytes[0] = (high >>> 24) & 0xff
  bytes[1] = (high >>> 16) & 0xff
  bytes[2] = (high >>> 8) & 0xff
  bytes[3] = high & 0xff
  bytes[4] = (low >>> 8) & 0xff
  bytes[5] = low & 0xff
  bytes[6] = (bytes[6]! & 0x0f) | 0x70
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  return formatUuid(bytes)
}

/** Returns a UUID of the given version. */
export function generateUuid(version: UuidVersion): string {
  return version === 'v7' ? uuidV7() : uuidV4()
}

/**
 * Reads the Unix ms timestamp from a version 7 UUID. Case and hyphens are ignored.
 *
 * @throws Error with a readable message when the value is not a valid version 7 UUID.
 */
export function decodeUuidV7(value: string): number {
  const hex = value.trim().replaceAll('-', '').toLowerCase()
  if (!/^[0-9a-f]{32}$/.test(hex)) throw new Error('A UUID has 32 hex characters, with or without hyphens.')
  if (hex[12] !== '7') throw new Error(`This is a version ${parseInt(hex[12]!, 16)} UUID. Only version 7 has a timestamp.`)
  if (!'89ab'.includes(hex[16]!)) throw new Error('The variant bits are not the RFC 9562 variant, so this is not a valid version 7 UUID.')
  return parseInt(hex.slice(0, 12), 16)
}
