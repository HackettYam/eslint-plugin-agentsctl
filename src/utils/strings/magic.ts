/**
 * Groups the `magic` family (mechanics of `no-magic-string`): the derived config and the
 *  threshold predicate live here; the Literals/TemplateLiterals walk and the meta stay in the
 *  rule. Exemption classification lives per family module: - `magic-constants.ts` - minimum
 *  threshold and border/TS-value sets. - `magic-borders.ts` - non-value borders with a DIRECT
 *  child (keys, callee, `typeof` comparison and import/export sources). - `magic-ancestors.ts`
 *  - ANCESTOR exemption (declaration point, exempt call arguments and the whole type space).
 * @file magic.ts
 */

import { isGreaterThanOrEquals } from '../predicates.js'

import type { NoMagicStringConfig } from './magic-shape.js'

export { isAncestorExempt } from './magic-ancestors.js'

export { insideTypeofComparison, isDirectExempt } from './magic-borders.js'

export { DEFAULT_MIN_LENGTH } from './magic-constants.js'

export type { NoMagicStringConfig } from './magic-shape.js'

/**
 * Decides whether a literal value crosses the threshold without matching an
 *  allow pattern.
 * @param value String literal whose trimmed length and allow patterns are
 *  checked.
 * @param config Derived config with the minimum length and compiled allow regexes.
 * @returns `true` when the value is long enough and matches no allow pattern.
 */
export const isMagic = (value: string, config: NoMagicStringConfig): boolean => (
  isGreaterThanOrEquals(value.trim().length, config.minLength)
  && config.allowRegExps.every((rx) => !rx.test(value))
)
