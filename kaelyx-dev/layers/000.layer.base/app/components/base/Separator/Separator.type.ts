import type { SpaceToken } from '#layers/base/shared/types/style.types'

export interface SeparatorProps {
    orientation?: SeparatorOrientation
    width?: number | string
    colour?: Colour
    padding?: SpaceToken
    paddingTop?: SpaceToken
    paddingRight?: SpaceToken
    paddingBottom?: SpaceToken
    paddingLeft?: SpaceToken
}

export type SeparatorOrientation = 'horizontal' | 'vertical'
