/**
 * Literal and kind classifiers for the universal helper suggestions (`no-raw-predicates`).
 * @file suggestion-kinds.ts
 */

export const isNullLiteralWord = (literal: string): boolean => literal === 'null'

export const isObjectKind = (kind: string | null): boolean => kind === 'object'

export const isComboKind = (kind: string | null): boolean => kind === 'object' || kind === 'string'

/**
 * Universal util for the nullish literal (`null` maps to isNull,
 *  otherwise isUndefined).
 * @param literal Literal word taken from the AST comparison.
 * @returns Universal helper name selected by the literal.
 */
export const nullishUtilOf = (literal: string): string => (
  isNullLiteralWord(literal) ? 'isNull' : 'isUndefined'
)
