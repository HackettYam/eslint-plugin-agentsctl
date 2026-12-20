/**
 * Equality comparators of the plugin, with the exact semantics of the `===` and
 *  `!==` operators this family replaces. Vendored from the source equality
 *  family the plugin was extracted from — keep both copies in sync by
 *  doc-ref. The raw operators appear HERE ONLY (the exemption that keeps the
 *  family self-contained).
 * @file equality.ts
 */

export const isEquals = <T>(a: T, b: T): boolean => a === b

export const isNotEquals = <T>(a: T, b: T): boolean => a !== b
