import { afterEach, describe, expect, it, vi } from 'vitest'
import { secureRandomInt } from './secureRandomInt'

/** Makes getRandomValues return the given uint32 values in turn. */
function mockRandom(...values: number[]) {
  const queue = [...values]
  return vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
    (array as Uint32Array)[0] = queue.shift()!
    return array
  })
}

describe('secureRandomInt', () => {
  afterEach(() => vi.restoreAllMocks())

  it('stays within 0 to max - 1', () => {
    for (let i = 0; i < 10_000; i++) {
      const value = secureRandomInt(7776)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(7776)
      expect(Number.isInteger(value)).toBe(true)
    }
  })

  it('rejects values in the biased tail and draws again', () => {
    const limit = 2 ** 32 - (2 ** 32 % 7776)
    const spy = mockRandom(limit, 2 ** 32 - 1, 7777)
    expect(secureRandomInt(7776)).toBe(1)
    expect(spy).toHaveBeenCalledTimes(3)
  })

  it('accepts the largest unbiased value', () => {
    const limit = 2 ** 32 - (2 ** 32 % 7776)
    mockRandom(limit - 1)
    expect(secureRandomInt(7776)).toBe(7775)
  })

  it('returns 0 when max is 1', () => {
    expect(secureRandomInt(1)).toBe(0)
  })

  it.each([0, -1, 1.5, NaN, 2 ** 32 + 1])('throws for max %s', (max) => {
    expect(() => secureRandomInt(max)).toThrow(RangeError)
  })
})
