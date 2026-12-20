/**
 * Classify operands as kind literals, nullish literals, narrow-safe identifiers or expression
 *  bodies.
 * @file operand-classifiers.ts
 */

import type { Rule } from 'eslint'

import { isString } from '../predicates.js'

/**
 * Read the string value of a literal operand used as a `typeof` kind word.
 * @param node Candidate operand; only `Literal` nodes carrying a string value supply a kind word.
 * @returns The literal string such as `'string'` or `'object'`, or `null` for other operands.
 */
export const kindLiteralOf = (node: Rule.Node): string | null => {
  const isStringLiteral = (
    node.type === 'Literal' && isString(node.value)
  )
  if (!isStringLiteral) return null

  return (node as { value: string }).value
}

/**
 * Name the nullish literal represented by an operand, distinguishing `null` from `undefined`.
 * @param node Candidate operand; the `null` keyword parses as a `Literal` and `undefined` parses as
 *  an identifier.
 * @returns `'null'`, `'undefined'` or `null` when the operand is neither nullish form.
 */
export const nullishLiteralOf = (node: Rule.Node): string | null => {
  const isNullKeyword = node.type === 'Literal' && node.value === null
  const isUndefinedIdentifier = (
    node.type === 'Identifier' && (node as { name?: string }).name === 'undefined'
  )
  if (isNullKeyword) return 'null'
  if (isUndefinedIdentifier) return 'undefined'

  return null
}

/**
 * Test whether an operand is a plain identifier that safely keeps TypeScript narrowing.
 * @param node Operand node, possibly null or undefined; member expressions are rejected because
 *  narrowing does not follow them.
 * @returns True for identifier operands with a type predicate, false for members and missing nodes.
 */
export const isIdentifierOperand = (
  node: Rule.Node | null | undefined,
): node is Rule.Node => node?.type === 'Identifier'

/**
 * Test whether an arrow body is an expression rather than a block statement.
 * @param body Function body node; any type other than `BlockStatement` means the arrow returns the
 *  expression directly.
 * @returns True for concise expression bodies, false for braced blocks.
 */
export const isExpressionBody = (body: Rule.Node): boolean => body.type !== 'BlockStatement'

export const needsParens = (node: Rule.Node): boolean => (
  node.type === 'AssignmentExpression' || node.type === 'SequenceExpression'
)
