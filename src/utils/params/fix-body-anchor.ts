/**
 * Finds the block anchors for the declaration insert, keeping directive prologues and
 *  preceding comments intact.
 * @file fix-body-anchor.ts
 */

import type { AST, Rule } from 'eslint'

import { isNode, type Node } from '../components/node.js'
import { isNull, isUndefined } from '../predicates.js'

/**
 * Checks whether a value is an array, the shape held by block statement bodies.
 * @param value Value tested with the `Array.isArray` predicate.
 * @returns True when the value is an array.
 */
const isValueArray = (value: unknown): value is unknown[] => Array.isArray(value)

/**
 * Checks whether a statement is a directive such as `'use strict'`.
 * @param node Statement node inspected for a string literal expression.
 * @returns True when the statement is a directive prologue entry.
 */
const isDirective = (node: Node): boolean => {
  const isExpression = node.type === 'ExpressionStatement'
  if (!isExpression) return false
  const { expression } = node
  const isLiteral = isNode(expression) && expression.type === 'Literal'
  const isString = isLiteral && typeof expression.value === 'string'

  return isString
}

/**
 * Reads the first executable statement of a block, skipping directives.
 * @param body Block statement node whose `body` array is scanned.
 * @returns First non-directive statement, or null when the block only holds directives.
 */
const firstStatementOf = (body: Node): Node | null => {
  const { body: statements } = body
  if (!isValueArray(statements)) return null
  for (const statement of statements) {
    if (!isNode(statement)) continue
    const isDirectiveStatement = isDirective(statement)
    if (isDirectiveStatement) continue

    return statement
  }

  return null
}

/**
 * Reads the range of the token before a statement, comments included.
 * @param context Rule context providing the source code token store.
 * @param target Node or token whose preceding token is located (the loose walk face).
 * @returns Range of the previous token, or null when it or its range is missing.
 */
const anchorOf = (
  context: Rule.RuleContext,
  target: unknown,
): [number, number] | null => {
  const { sourceCode } = context
  const cursor = target as Rule.Node | AST.Token
  const anchor = sourceCode.getTokenBefore(
    cursor,
    { includeComments: true },
  )
  const isMissing = isNull(anchor)
  if (isMissing) return null
  const { range } = anchor
  const isMissingRange = isUndefined(range)
  if (isMissingRange) return null

  return [range[0], range[1]]
}

export { anchorOf, firstStatementOf }
