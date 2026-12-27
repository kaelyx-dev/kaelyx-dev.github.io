import type { SpaceToken } from '#layers/base/shared/types/style.types'

/** A row of data for BaseTable: one value per column key. Any object type, interfaces included. */
export type TableRow = object

/** One column of a BaseTable. */
export interface TableColumn<Row extends TableRow = TableRow> {
    /** Key of the value in each row. Also names the `header-<key>` and `cell-<key>` slots. */
    key: Extract<keyof Row, string>
    /** Header text. Defaults to the key. */
    label?: string
    /** Horizontal alignment of the header and cells. Defaults to `start`. */
    align?: 'start' | 'center' | 'end'
    /** Column width as a CSS length, e.g. '10rem' or '30%'. Without it, the browser sizes the column. */
    width?: string
    /** Make the column as narrow as its content, on one line. Useful for labels in a `fill` table. */
    shrink?: boolean
    /** Let long values without spaces, e.g. URLs or identifiers, break at any character. */
    breakAnywhere?: boolean
}

/**
 * Where the header cells go.
 * - `row`: a header row of column labels at the top.
 * - `column`: the first column holds the row headers, with no header row.
 * - `both`: a header row and a first column of row headers.
 * - `none`: data cells only.
 */
export type TableHeaders = 'row' | 'column' | 'both' | 'none'

export interface TableProps<Row extends TableRow = TableRow> {
    /** Columns to show, in order. Without them, the default slot is rendered inside the table instead. */
    columns?: TableColumn<Row>[]
    /** Data rows. Only used with `columns`. */
    rows?: Row[]
    /** Key of the row value that identifies each row, or a function that returns it. Defaults to the index. */
    rowKey?: Extract<keyof Row, string> | ((row: Row, index: number) => PropertyKey)
    /** Where the header cells go. Defaults to `row`. */
    headers?: TableHeaders
    /** Span the full width of the container. Defaults to false, where the table is as wide as its content. */
    fill?: boolean
    /** Shade every other body row. Defaults to true. */
    striped?: boolean
    /** Space token for the gap between columns. Defaults to `s`. */
    gap?: SpaceToken
    /** Caption that describes the table. Use the `caption` slot for rich content. */
    caption?: string
    /** Keep the caption for screen readers only. Defaults to false. */
    captionHidden?: boolean
    /** Text shown in a single row when `rows` is empty. Use the `empty` slot for rich content. */
    emptyText?: string
}
