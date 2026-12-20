/**
 * Composed parts of the logical chain (`no-raw-predicates` family): side descriptor (typeof or
 *  nullish) and node part dispatcher.
 * @file suggestion-parts.ts
 */

import type { Rule } from 'eslint'

import {
  asBinary,
  kindLiteralOf,
  nullishLiteralOf,
  typeofOperandOf,
  unwrapAll,
  type BinaryShape,
  type TextOf,
} from './operands.js'
import { type ComboPart } from './suggestion-combo-types.js'
import {
  isComboKind,
  isNullLiteralWord,
  isObjectKind,
} from './suggestion-kinds.js'
import { notEmptyPartOf } from './suggestion-length-parts.js'
import {
  isStrictEquals,
  isStrictGreaterThan,
  isStrictNotEquals,
} from './suggestion-operators.js'

const typeofPartOf = (be: BinaryShape, text: TextOf): ComboPart | null => {
  const operandNode = typeofOperandOf(be.left) ?? typeofOperandOf(be.right)
  const kind = kindLiteralOf(be.right) ?? kindLiteralOf(be.left)
  if (!isComboKind(kind) || !operandNode) return null

  return { kind: isObjectKind(kind) ? 'typeofObject' : 'typeofString', operand: text(operandNode) }
}

const nullishPartOf = (be: BinaryShape, text: TextOf): ComboPart | null => {
  const leftName = nullishLiteralOf(be.left)
  const literal = leftName ?? nullishLiteralOf(be.right)
  if (!literal) return null
  const operandNode = leftName ? be.right : be.left
  const positive = isStrictEquals(be.operator)
  if (isNullLiteralWord(literal)) return { kind: positive ? 'null' : 'notNull', operand: text(operandNode) }

  return { kind: positive ? 'undefined' : 'notUndefined', operand: text(operandNode) }
}

/** `typeof X === 'object'|'string'` part (positive). */

/** Nullish part (`X === null` or `X !== undefined`, in either direction). */

/**
 * Dispatcher for the composed part of a chain node (or `null`).
 * @param node Chain node proposed for a composed helper.
 * @param text Renders an AST node as source text.
 * @returns Matching composed part, or null when the node is not a part.
 */
export const comboPartOf = (node: Rule.Node, text: TextOf): ComboPart | null => {
  const be = asBinary(unwrapAll(node))
  if (!be) return null
  if (isStrictEquals(be.operator)) return typeofPartOf(be, text) ?? nullishPartOf(be, text)
  if (isStrictNotEquals(be.operator)) return nullishPartOf(be, text) ?? notEmptyPartOf(be, text)
  if (isStrictGreaterThan(be.operator)) return notEmptyPartOf(be, text)

  return null
}
