/**
 * Barrel of the vendored predicate family of the plugin: the guard families live in their
 *  own module, while this file only re-exports them (re-exports are the module import face)
 *  under a stable entry for consumers and the predicate-fix tooling. The raw operators of
 *  the family appear in the sibling modules ONLY (the exemption that keeps the family
 *  self-contained).
 * @file predicates.ts
 */

export { isEquals, isNotEquals } from './equality.js'

export {
  isDefined,
  isNull,
  isNullish,
  isUndefined,
} from './nullish.js'

export {
  isGreaterThan,
  isGreaterThanOrEquals,
  isLessThan,
  isLessThanOrEquals,
} from './order.js'

export {
  isBigInt,
  isBoolean,
  isNumber,
  isSymbol,
} from './primitives.js'

export { isFilled, isString } from './string.js'

export {
  asArray,
  isArray,
  isFunction,
  isRecord,
} from './structure.js'
