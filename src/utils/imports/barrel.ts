/**
 * Exposes the project barrel import fixer used by `no-raw-predicates`, delegating
 *  specifier, shape, walk, insert and merge work to sibling modules.
 * @file barrel.ts
 */

export { utilsImportFix } from './barrel-merge.js'

export { utilsSpecifierFor } from './barrel-spec.js'
