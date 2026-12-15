const UINT32_RANGE = 2 ** 32

/**
 * Returns a uniformly distributed integer from 0 to max - 1, using the Web Crypto CSPRNG.
 * Rejection sampling removes the modulo bias a plain `% max` would add.
 *
 * @param max Exclusive upper bound, from 1 to 2^32.
 */
export function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > UINT32_RANGE) {
    throw new RangeError(`max must be an integer from 1 to 2^32, got ${max}`)
  }

  const limit = UINT32_RANGE - (UINT32_RANGE % max)
  const buffer = new Uint32Array(1)
  do {
    crypto.getRandomValues(buffer)
  } while (buffer[0]! >= limit)
  return buffer[0]! % max
}
