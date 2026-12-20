/**
 * Map `typeof` kind words and ordering operators to the universal guard helpers the rule
 *  suggests.
 * @file operand-constants.ts
 */

/**
 * Map each `typeof` kind word to its universal guard helper, deliberately omitting `undefined`.
 */
export const TYPEOF_GUARD_BY_KIND: Record<string, string> = {
  bigint: 'isBigInt',
  boolean: 'isBoolean',
  function: 'isFunction',
  number: 'isNumber',
  object: 'isRecord',
  string: 'isString',
  symbol: 'isSymbol',
}

/** Map each ordering operator to the universal guard helper that replaces a raw comparison. */
export const ORDER_GUARD_BY_OPERATOR: Record<string, string> = {
  '<': 'isLessThan',
  '<=': 'isLessThanOrEquals',
  '>': 'isGreaterThan',
  '>=': 'isGreaterThanOrEquals',
}
