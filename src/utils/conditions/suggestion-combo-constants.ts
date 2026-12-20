/**
 * Composed suggestion constants (the `no-raw-predicates` family): the endorsed pair matchers
 *  over the same operand (isRecord, isDefined, isFilled, isNullish). The shapes live in
 *  `suggestion-combo-types.ts`.
 * @file suggestion-combo-constants.ts
 */

import type { ComboMatcher } from './suggestion-combo-types.js'

export const COMBO_MATCHERS: ComboMatcher[] = [
  {
    kinds: ['notNull', 'typeofObject'],
    op: '&&',
    util: 'isRecord',
  },
  {
    kinds: ['notNull', 'notUndefined'],
    op: '&&',
    util: 'isDefined',
  },
  {
    kinds: ['typeofObject', 'notNull'],
    op: '&&',
    util: 'isRecord',
  },
  {
    kinds: ['typeofString', 'notEmpty'],
    op: '&&',
    util: 'isFilled',
  },
  {
    kinds: ['null', 'undefined'],
    op: '||',
    util: 'isNullish',
  },
  {
    kinds: ['undefined', 'null'],
    op: '||',
    util: 'isNullish',
  },
]
