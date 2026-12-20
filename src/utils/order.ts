/**
 * Ordering comparators of the vendored family, with the exact semantics of the
 *  `>`/`>=`/`<`/`<=` operators over orderable operands (`Comparable`). This is the only
 *  place those operators appear: rule conditions compose these helpers instead of writing
 *  them raw (rule `agentsctl/no-raw-predicates`).
 * @file order.ts
 */

import type { Comparable } from './order-types.js'

export const isGreaterThan = <T extends Comparable>(a: T, b: T): boolean => a > b

export const isGreaterThanOrEquals = <T extends Comparable>(a: T, b: T): boolean => a >= b

export const isLessThan = <T extends Comparable>(a: T, b: T): boolean => a < b

export const isLessThanOrEquals = <T extends Comparable>(a: T, b: T): boolean => a <= b
