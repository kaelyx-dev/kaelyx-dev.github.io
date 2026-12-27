import type { ThemeRole } from '#themes'
import type { Prettify } from '@kaelyx/ts-kit'

export type FontStyle = 'title' | 'body'
export type HeaderFontSize = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
export type ParagraphFontSize = 'p1' | 'p2' | 'p3'
export type BoldParagraphFontSize = 'p1-bold' | 'p2-bold' | 'p3-bold'
/**
 * Font size tokens. Keep in step with $font-size and $font-size-style in
 * app/assets/scss/tools/_typography.scss.
 */
export type FontSize = HeaderFontSize | ParagraphFontSize | BoldParagraphFontSize
/** Font size tokens for icons. Icons take the size only, so the bold variants are left out. */
export type IconSize = HeaderFontSize | ParagraphFontSize

export type ThemeRolePart = 'contrast' | 'text' | 'hover' | 'subtle' | 'border'
export type ThemeRoleColour = ThemeRole | `${ThemeRole}-${ThemeRolePart}`
export type ThemeBaseColour = 'background' | 'foreground'
export type ThemeSurfaceColour = 'surface' | 'surface-raised' | 'surface-sunken'
export type ThemeTextColour = 'text' | 'text-muted' | 'text-subtle'
export type ThemeBorderColour = 'border' | 'border-subtle' | 'border-strong'
export type ThemeNeutralColour = ThemeSurfaceColour | ThemeTextColour | ThemeBorderColour
export type ThemeColour = ThemeBaseColour | ThemeNeutralColour | ThemeRoleColour

export type HexColour = `#${string}`

export type Colour = Prettify<ThemeColour | HexColour>


export type SpaceScale = ['3xs', '2xs', 'xs', 's', 'm', 'l', 'xl', '2xl', '3xl', '4xl']
export type FixedSpaceToken = '4xs'
export type SpaceToken = FixedSpaceToken | SpaceScale[number]
type SpacePairsOf<T extends readonly string[]> = T extends readonly [infer Head extends string, ...infer Rest extends string[]]
    ? `${Head}-${Rest[number]}` | SpacePairsOf<Rest>
    : never
export type SpacePair = SpacePairsOf<SpaceScale>
export type Space = SpaceToken | SpacePair

export {}