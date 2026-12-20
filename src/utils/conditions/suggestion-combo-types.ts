/**
 * Type shapes of the composed suggestion matchers: the chain kinds, one chain side and the
 *  endorsed matcher record.
 * @file suggestion-combo-types.ts
 */

/** Composed descriptor of one side of the chain (or `null`). */
export type ComboKind = 'notEmpty' | 'notNull' | 'notUndefined' | 'null' | 'typeofObject' | 'typeofString' | 'undefined'

/** Composed part of one chain side: the kind plus its textual operand. */
export type ComboPart = { kind: ComboKind, operand: string }

/** Endorsed pair matcher: the chain operator plus the destination util. */
export type ComboMatcher = {
  kinds: [ComboKind, ComboKind],
  op: string,
  util: string,
}
