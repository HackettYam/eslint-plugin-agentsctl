/**
 * Atomic suggestions for a raw BinaryExpression (the `no-raw-predicates` family): nullish
 *  literal (`== null`/`!= undefined`), `typeof` and order — from the comparison to the exact
 *  universal helper, including args and negation. Discriminating generic equality stays EXEMPT
 *  in the dispatch (see the header of the `no-raw-predicates` rule and of the family).
 * @file suggestion-atomic.ts
 */

import {
  isIdentifierOperand,
  kindLiteralOf,
  nullishLiteralOf,
  ORDER_GUARD_BY_OPERATOR,
  TYPEOF_GUARD_BY_KIND,
  typeofOperandOf,
  type BinaryShape,
  type Suggestion,
  type TextOf,
} from './operands.js'
import { isObjectKind, nullishUtilOf } from './suggestion-kinds.js'
import {
  isLooseEquals,
  isLooseNotEquals,
  isStrictNotEquals,
} from './suggestion-operators.js'

/**
 * Suggestion built from `typeof` (`typeof X === 'kind'`), exempt on
 *  `!== 'object'` because TS narrowing lives in the operator and negating
 *  it breaks the narrow.
 * @param be Binary comparison shape with the `typeof` operand and kind.
 * @param text Renders an AST node as source text.
 * @returns Helper suggestion, or null when the shape does not qualify.
 */
export const typeofSuggestion = (be: BinaryShape, text: TextOf): Suggestion | null => {
  const operandNode = typeofOperandOf(be.left) ?? typeofOperandOf(be.right)
  if (!isIdentifierOperand(operandNode)) return null
  const kind = kindLiteralOf(be.right) ?? kindLiteralOf(be.left)
  const { [kind ?? '']: util } = TYPEOF_GUARD_BY_KIND
  if (!util) return null
  const negated = isStrictNotEquals(be.operator)
  if (isObjectKind(kind) && negated) return null

  return {
    args: [text(operandNode)],
    negated,
    util,
  }
}

/**
 * Order suggestion over two raw operands (no narrowing involved).
 * @param be Binary comparison shape holding operator and operands.
 * @param text Renders an AST node as source text.
 * @returns Ordered helper suggestion, or null for unordered operators.
 */
export const operandSuggestion = (be: BinaryShape, text: TextOf): Suggestion | null => {
  const { [be.operator]: ordered } = ORDER_GUARD_BY_OPERATOR
  if (ordered) {
    return {
      args: [text(be.left), text(be.right)],
      negated: false,
      util: ordered,
    }
  }

  return null
}

/**
 * Loose equality against a nullish literal (`== null` included).
 * @param be Binary comparison shape with the nullish literal side.
 * @param text Renders an AST node as source text.
 * @returns isNullish or isDefined suggestion, or null when inapplicable.
 */
export const nullishSuggestion = (be: BinaryShape, text: TextOf): Suggestion | null => {
  const leftName = nullishLiteralOf(be.left)
  const literal = leftName ?? nullishLiteralOf(be.right)
  if (!literal) return null
  const operandNode = leftName ? be.right : be.left
  if (!isIdentifierOperand(operandNode)) return null
  const operand = text(operandNode)
  if (isLooseEquals(be.operator)) {
    return {
      args: [operand],
      negated: false,
      util: 'isNullish',
    }
  }
  if (isLooseNotEquals(be.operator)) {
    return {
      args: [operand],
      negated: false,
      util: 'isDefined',
    }
  }

  return {
    args: [operand],
    negated: isStrictNotEquals(be.operator),
    util: nullishUtilOf(literal),
  }
}
