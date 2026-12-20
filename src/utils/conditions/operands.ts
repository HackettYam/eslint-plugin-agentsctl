/**
 * Re-export the shared operand surface, including shapes, guard maps, unwrapping and
 *  classifiers, from one stable barrel path.
 * @file operands.ts
 */

export {
  isExpressionBody,
  isIdentifierOperand,
  kindLiteralOf,
  needsParens,
  nullishLiteralOf,
} from './operand-classifiers.js'

export {
  asBinary,
  asLogical,
  unwrapAll,
} from './operand-casts.js'

export { ORDER_GUARD_BY_OPERATOR, TYPEOF_GUARD_BY_KIND } from './operand-constants.js'

export { isNegation, typeofOperandOf } from './operand-unary.js'

export type {
  BinaryShape,
  LogicalShape,
  LooseNode,
  Suggestion,
  TextOf,
} from './operands-types.js'
