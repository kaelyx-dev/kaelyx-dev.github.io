export interface EntryProps extends Partial<BlogPost> {
    path: string
    /** Words in the post body, used for the read time. */
    wordCount?: number
}