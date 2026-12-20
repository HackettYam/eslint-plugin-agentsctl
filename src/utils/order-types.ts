/**
 * Type contracts of the vendored predicate family (consumers import them).
 * @file order-types.ts
 */

/**
 * Orderable operands accepted by the ordering comparators (`order.ts`, a
 *  family re-exported by the `predicates.ts` barrel).
 */
export type Comparable = bigint | number | string
