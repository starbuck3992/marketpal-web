import { GridifyQueryBuilder, ConditionalOperator } from 'gridify-client'

export { GridifyQueryBuilder, ConditionalOperator }

/**
 * Turns a GridifyQueryBuilder into an $api query object: drops the empty
 * `orderBy`/`filter` the builder always emits, and merges any non-Gridify
 * params the endpoint also takes (e.g. `featured`, `year`, `quarter`).
 * Use the builder for compound/escaped filters; a plain ready-made `orderBy`
 * string is cleaner passed straight through `extra`.
 */
export function gridifyQuery(
  builder: GridifyQueryBuilder,
  extra?: Record<string, unknown>,
): Record<string, unknown> {
  const { page, pageSize, orderBy, filter } = builder.build()
  return {
    page,
    pageSize,
    ...(orderBy ? { orderBy } : {}),
    ...(filter ? { filter } : {}),
    ...extra,
  }
}
