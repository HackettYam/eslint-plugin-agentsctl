/**
 * Mechanics of `no-loose-declarations`: module surface consumed by the rule — module-level
 *  loose constants and type declarations (dedicated-file defaults, exempt function and class
 *  inits, and the statement guard). The mechanics tree lives split by family across the
 *  siblings (shapes in `loose-shape`, looseness predicates in `loose-predicates`, reports in
 *  `loose-report`, statement guard in `loose-check`, defaults in `loose-defaults`), and
 *  consumers keep the original import path.
 * @file loose.ts
 */

export { checkStatement } from './loose-check.js'

export { DEFAULT_PATTERNS } from './loose-defaults.js'

export { reportLooseStatements } from './loose-program.js'
