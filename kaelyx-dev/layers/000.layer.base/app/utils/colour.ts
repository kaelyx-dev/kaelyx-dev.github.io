/** Prefix of the custom properties the themes module emits for colour tokens. */
const COLOUR_PROPERTY_PREFIX = '--colour-'

/** Matches #rgb, #rgba, #rrggbb and #rrggbbaa. */
const HEX_COLOUR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i

/**
 * Checks that a value is a valid hex colour string.
 * @param value The value to check.
 * @returns True if the value is #rgb, #rgba, #rrggbb or #rrggbbaa.
 */
export const isHexColour = (value: string): value is HexColour => HEX_COLOUR.test(value)

/**
 * Turns a Colour into a CSS value. Hex colours are returned as given, theme colours as a var() of
 * their --colour-* property, e.g. 'surface-sunken' becomes 'var(--colour-surface-sunken)'.
 * @param colour A theme colour name or a hex colour.
 * @returns The CSS value, or undefined if no colour is given or the hex colour is not valid.
 */
export const resolveColour = (colour?: Colour): string | undefined => {
  if (!colour) return undefined

  if (colour.startsWith('#')) {
    if (isHexColour(colour)) return colour
    if (import.meta.dev) console.warn(`[resolveColour] '${colour}' is not a valid hex colour.`)
    return undefined
  }

  return `var(${COLOUR_PROPERTY_PREFIX}${colour})`
}
