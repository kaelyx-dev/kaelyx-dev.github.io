import type { OneOf } from "@kaelyx/ts-kit"

/**
 * Sources that can be used to work out the read time. Exactly one must be given.
 */
export type ReadTimeSources = { el: HTMLElement; count: number; content: string }

export type ReadTimeProps = Partial<ReadTimeSources> &
    /* @vue-ignore */ OneOf<ReadTimeSources> & {
        wpm?: number
    }
