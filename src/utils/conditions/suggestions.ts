/**
 * Universal helper suggestions for the `no-raw-predicates` family: from a raw BinaryExpression
 *  (atomic: nullish → typeof → order) or from a logical chain of exactly 2 parts over the same
 *  operand (combo: isRecord, isFilled, isDefined, isNullish) to the exact helper, plus the
 *  replacement text. Generic `===`/`!==` equality against a literal or discriminant const stays
 *  EXEMPT (TS aliased-discriminant narrowing lives in the operator — see the header of the
 *  `no-raw-predicates` rule). Surface split by responsibility: `suggestion-atomic` (atomic
 *  suggestions), `suggestion-parts`/`suggestion-length-parts` (chain parts),
 *  `suggestion-combo-matchers` (endorsed pair matchers),
 *  `suggestion-operators`/`suggestion-kinds` (operator and kind predicates); the family entry
 *  points live here.
 * @file suggestions.ts
 */

import {
  typeofOperandOf,
  type BinaryShape,
  type LogicalShape,
  type Suggestion,
  type TextOf,
} from './operands.js'
import {
  nullishSuggestion,
  operandSuggestion,
  typeofSuggestion,
} from './suggestion-atomic.js'
import { COMBO_MATCHERS } from './suggestion-combo-constants.js'
import { comboPartOf } from './suggestion-parts.js'

/**
 * Atomic suggestion for a BinaryExpression (or `null` when it does not
 *  apply). Priority: nullish literal (`X !== null` becomes !isNull, not
 *  isNotEquals) → typeof → order. Generic `===`/`!==` equality against a
 *  literal or discriminant const stays EXEMPT, because TS
 *  aliased-discriminant narrowing lives in the operator and `isEquals`
 *  would break it (the helpers remain available for contexts without
 *  narrowing).
 * @param be Binary comparison shape proposed for a helper.
 * @param text Renders an AST node as source text.
 * @returns Chosen suggestion, or null when no helper applies.
 */
export const suggestionOf = (be: BinaryShape, text: TextOf): Suggestion | null => {
  const nullish = nullishSuggestion(be, text)
  if (nullish) return nullish
  const typeofOperand = typeofOperandOf(be.left) ?? typeofOperandOf(be.right)
  if (typeofOperand) return typeofSuggestion(be, text)

  return operandSuggestion(be, text)
}

/**
 * Is the 2-part chain an endorsed composed pair (universal helper)?
 * @param logical Logical chain shape with operator and sides.
 * @param text Renders an AST node as source text.
 * @returns Composed suggestion, or null when no matcher matches.
 */
export const comboSuggestion = (logical: LogicalShape, text: TextOf): Suggestion | null => {
  const left = comboPartOf(logical.left, text)
  const right = comboPartOf(logical.right, text)
  if (!left || !right) return null
  const match = COMBO_MATCHERS.find((matcher) => (
    matcher.op === logical.operator
    && left.operand === right.operand
    && (
      (matcher.kinds[0] === left.kind && matcher.kinds[1] === right.kind)
      || (matcher.kinds[0] === right.kind && matcher.kinds[1] === left.kind)
    )
  ))
  if (!match) return null

  return {
    args: [left.operand],
    negated: false,
    util: match.util,
  }
}

/**
 * Textual replacement expression (negation included, plus args).
 * @param suggestion Chosen helper suggestion for the report.
 * @returns Replacement expression text ready for the fixer.
 */
export const replacementOf = (suggestion: Suggestion): string => {
  const prefix = suggestion.negated ? '!' : ''

  return `${prefix}${suggestion.util}(${suggestion.args.join(', ')})`
}
