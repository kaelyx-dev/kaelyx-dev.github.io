import type { Duration, DurationUnit, FormatDurationOptions } from '#layers/base/shared/types/duration.types'

/** Units from largest to smallest, with their length in milliseconds. */
const UNITS: readonly (readonly [unit: DurationUnit, length: number])[] = [
    ['days', 86_400_000],
    ['hours', 3_600_000],
    ['minutes', 60_000],
    ['seconds', 1_000],
    ['milliseconds', 1],
]

/** Duration conversion and formatting. */
export const useDuration = () => {

    /** Adds up every unit given, in milliseconds. */
    const toMilliseconds = (duration: Duration): number =>
        UNITS.reduce((total, [unit, length]) => total + (duration[unit] ?? 0) * length, 0)

    const formatUnit = (amount: number, unit: DurationUnit): string =>
        `${amount} ${Math.abs(amount) === 1 ? unit.slice(0, -1) : unit}`

    /**
     * Formats a duration, e.g. { minutes: 61 } as '1 hour, 1 minute'. Units with no value are left out.
     * Without collapse, it uses the smallest unit given, to at most 2 decimal places: '61 minutes'.
     */
    const formatDuration = (duration: Duration, { collapse = true, maxUnit = 'days' }: FormatDurationOptions = {}): string => {
        const total = Math.round(toMilliseconds(duration))
        const maxIndex = UNITS.findIndex(([unit]) => unit === maxUnit)
        const smallestIndex = UNITS.findLastIndex(([unit]) => duration[unit] !== undefined)
        const [baseUnit, baseLength] = UNITS[Math.max(maxIndex, smallestIndex)]!

        if (!collapse || total === 0) {
            return formatUnit(+(total / baseLength).toFixed(2), baseUnit)
        }

        let remaining = total
        return UNITS.slice(maxIndex).flatMap(([unit, length]) => {
            const amount = Math.trunc(remaining / length)
            remaining %= length
            return amount ? formatUnit(amount, unit) : []
        }).join(', ')
    }

    return { toMilliseconds, formatDuration }
}
