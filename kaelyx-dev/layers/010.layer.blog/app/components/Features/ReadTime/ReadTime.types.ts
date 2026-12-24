import type { OneOf } from "@kaelyx/ts-kit"
import type { DurationUnit } from "#layers/base/shared/types/duration.types"

/**
 * Sources that can be used to work out the read time. Exactly one must be given.
 */
export type ReadTimeSources = { el: HTMLElement; count: number; content: string }

export type ReadTimeProps = Partial<ReadTimeSources> &
    /* @vue-ignore */ OneOf<ReadTimeSources> & {
        wpm?: number
        label?: string
        showLabel?: boolean
        /** Shows '1 hour, 1 minute' rather than '61 minutes'. Default true. */
        collapse?: boolean
        /** Largest unit to show. Default 'days'. */
        maxUnit?: DurationUnit
    }
