/**
 * Catalog of expressions that produce new collections, objects or functions: array methods,
 *  `Object`/`Array` global helpers, handler-binding helpers and collection constructors. Hooks
 *  family, consumed by `collections.ts`.
 * @file collection-constants.ts
 */

/**
 * Methods that return a new array or object (or reduce the receiver
 *  to one).
 */
export const COLLECTION_METHODS = new Set([
  'concat',
  'filter',
  'flatMap',
  'map',
  'reduce',
  'reduceRight',
  'reverse',
  'slice',
  'sort',
  'splice',
  'split',
  'toReversed',
  'toSorted',
  'toSpliced',
])

/**
 * Global objects whose methods build new collections (`Object.keys`,
 *  ...)
 */
export const GLOBAL_COLLECTIONS = new Set(['Array', 'Object'])

/** Methods of `Object` and `Array` that return a fresh reference. */
export const GLOBAL_COLLECTION_METHODS = new Set([
  'assign',
  'create',
  'entries',
  'from',
  'fromEntries',
  'keys',
  'of',
  'values',
])

/** Frontend handler adapters that return a freshly bound function. */
export const BIND_HELPERS = new Set([
  'bindArg',
  'bindArgs',
  'bindChecked',
  'bindNumber',
  'bindValue',
])

/**
 * Collection constructors such as `new Map()`, `new Set()` and their
 *  weak variants.
 */
export const NEW_COLLECTIONS = new Set([
  'Array',
  'Map',
  'Set',
  'WeakMap',
  'WeakSet',
])
