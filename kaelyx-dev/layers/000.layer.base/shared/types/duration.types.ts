export type DurationUnit = 'days' | 'hours' | 'minutes' | 'seconds' | 'milliseconds'

/** A duration given by unit, e.g. { minutes: 61 }. Needs at least one unit; several are added together. */
export type Duration = {
    [Unit in DurationUnit]: Record<Unit, number> & Partial<Record<DurationUnit, number>>
}[DurationUnit]

export interface FormatDurationOptions {
    /** Splits the duration into larger units: '1 hour, 1 minute' rather than '61 minutes'. Default true. */
    collapse?: boolean
    /** Largest unit to show, e.g. 'hours' gives '25 hours' rather than '1 day, 1 hour'. Default 'days'. */
    maxUnit?: DurationUnit
}
