import { secureRandomInt } from './secureRandomInt'

/** Crockford's Base32 alphabet, which leaves out I, L, O and U. */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const TIME_LENGTH = 10
const RANDOM_LENGTH = 16
const MAX_TIMESTAMP = 2 ** 48 - 1

/**
 * Returns a ULID: a 48-bit Unix ms timestamp then 80 random bits, as 26 Crockford Base32 characters.
 * See https://github.com/ulid/spec.
 */
export function generateUlid(timestamp: number = Date.now()): string {
  if (!Number.isInteger(timestamp) || timestamp < 0 || timestamp > MAX_TIMESTAMP) {
    throw new RangeError(`timestamp must be an integer from 0 to 2^48 - 1, got ${timestamp}`)
  }

  // Division, not bitwise ops, because 48 bits is more than JavaScript's 32-bit bitwise range
  let time = ''
  let remaining = timestamp
  for (let i = 0; i < TIME_LENGTH; i++) {
    time = ALPHABET[remaining % 32] + time
    remaining = Math.floor(remaining / 32)
  }

  let random = ''
  for (let i = 0; i < RANDOM_LENGTH; i++) random += ALPHABET[secureRandomInt(32)]

  return time + random
}

/** The parts of a decoded ULID. */
export interface DecodedUlid {
  /** Unix timestamp in milliseconds. */
  timestamp: number
  /** The 80 random bits, as 20 lower-case hex characters. */
  randomness: string
}

/**
 * Decodes a ULID into its timestamp and random parts. Case is ignored, as the spec allows.
 *
 * @throws Error with a readable message when the value is not a valid ULID.
 */
export function decodeUlid(value: string): DecodedUlid {
  const ulid = value.trim().toUpperCase()
  if (ulid.length !== TIME_LENGTH + RANDOM_LENGTH) {
    throw new Error(`A ULID has ${TIME_LENGTH + RANDOM_LENGTH} characters, this has ${ulid.length}.`)
  }

  const digits = Array.from(ulid, (char, index) => {
    const digit = ALPHABET.indexOf(char)
    if (digit === -1) throw new Error(`"${value.trim()[index]}" at position ${index + 1} is not a Crockford Base32 character.`)
    return digit
  })

  // The first character carries only 3 timestamp bits, so anything above 7 overflows 48 bits
  if (digits[0]! > 7) throw new Error('The timestamp is too large. A ULID must start with 0 to 7.')

  const timestamp = digits.slice(0, TIME_LENGTH).reduce((total, digit) => total * 32 + digit, 0)
  const randomness = digits
    .slice(TIME_LENGTH)
    .reduce((total, digit) => total * 32n + BigInt(digit), 0n)
    .toString(16)
    .padStart(20, '0')

  return { timestamp, randomness }
}
