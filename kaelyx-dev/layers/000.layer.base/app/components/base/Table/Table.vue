<template>
  <div
    :class="[
      'base-table',
      {
        'base-table--fill': props.fill,
        'base-table--plain': !props.striped,
        [`base-table--gap-${props.gap}`]: props.gap !== 's',
      },
    ]"
  >
    <table class="base-table__table">
      <caption
        v-if="props.caption || slots.caption"
        :class="['base-table__caption', { 'base-table__caption--hidden': props.captionHidden }]"
      >
        <slot name="caption">{{ props.caption }}</slot>
      </caption>

      <template v-if="props.columns">
        <colgroup v-if="hasWidths">
          <col v-for="column in props.columns" :key="column.key" :style="column.width ? { inlineSize: column.width } : undefined">
        </colgroup>

        <thead v-if="headerRow">
          <tr>
            <th v-for="column in props.columns" :key="column.key" scope="col" :class="cellClass(column)">
              <slot :name="`header-${column.key}`" :column="column">{{ column.label ?? column.key }}</slot>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in props.rows" :key="keyOf(row, index)">
            <component
              :is="headerColumn && columnIndex === 0 ? 'th' : 'td'"
              v-for="(column, columnIndex) in props.columns"
              :key="column.key"
              :scope="headerColumn && columnIndex === 0 ? 'row' : undefined"
              :class="cellClass(column)"
            >
              <slot :name="`cell-${column.key}`" :row="row" :value="cellValue(row, column)" :column="column" :index="index">
                {{ cellValue(row, column) }}
              </slot>
            </component>
          </tr>
          <tr v-if="!props.rows?.length && (props.emptyText || slots.empty)">
            <td :colspan="props.columns.length" class="base-table__empty">
              <slot name="empty">{{ props.emptyText }}</slot>
            </td>
          </tr>
        </tbody>
      </template>

      <slot v-else />
    </table>
  </div>
</template>

<script lang="ts" setup generic="Row extends TableRow">
import type { TableColumn, TableProps, TableRow } from './Table.type';

const props = withDefaults(defineProps<TableProps<Row>>(), {
  headers: 'row',
  fill: false,
  striped: true,
  gap: 's',
  captionHidden: false,
})

/** `header-<key>` and `cell-<key>` slots replace the header and cells of one column. */
const slots = defineSlots<{
  default?: () => unknown
  caption?: () => unknown
  empty?: () => unknown
} & {
  [name: `header-${string}`]: (scope: { column: TableColumn<Row> }) => unknown
} & {
  [name: `cell-${string}`]: (scope: { row: Row, value: unknown, column: TableColumn<Row>, index: number }) => unknown
}>()

/** Value of one column in a row. */
function cellValue(row: Row, column: TableColumn<Row>): unknown {
  return row[column.key as keyof Row]
}

const headerRow = computed(() => props.headers === 'row' || props.headers === 'both')
const headerColumn = computed(() => props.headers === 'column' || props.headers === 'both')
const hasWidths = computed(() => props.columns?.some(column => column.width) ?? false)

function keyOf(row: Row, index: number): PropertyKey {
  if (typeof props.rowKey === 'function') return props.rowKey(row, index)
  if (props.rowKey) return row[props.rowKey as keyof Row] as PropertyKey
  return index
}

function cellClass(column: TableColumn<Row>) {
  return {
    [`base-table__cell--${column.align}`]: column.align && column.align !== 'start',
    'base-table__cell--shrink': column.shrink,
    'base-table__cell--break': column.breakAnywhere,
  }
}
</script>
