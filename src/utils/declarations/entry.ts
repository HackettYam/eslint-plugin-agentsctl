/**
 * Mechanics of `no-entry-inline-logic`: module surface consumed by the rule — the module body
 *  guard of a composition entry (non-exported functions and classes, inline declared types and
 *  non-UPPER_SNAKE variables are reported). The mechanics tree lives split by family across the
 *  siblings (shapes in `entry-shape`, entry defaults in `entry-defaults`, body guard in
 *  `entry-guard`), and consumers keep the original import path.
 * @file entry.ts
 */

export { DEFAULT_PATTERNS } from './entry-defaults.js'

export { checkEntryProgram, checkEntryStatement } from './entry-guard.js'
