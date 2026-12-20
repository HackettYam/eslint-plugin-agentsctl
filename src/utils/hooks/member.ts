/**
 * Static name reads from a loose AST: identifiers and member callees. Shared by the hook rules
 *  for collections, bind adapters and effects.
 * @file member.ts
 */

import { isNode, type Node } from '../components/node.js'
import { isString } from '../predicates.js'

/**
 * Reads the name of an `Identifier` node, or null for other shapes.
 * @param value AST value that may be an identifier node.
 * @returns Identifier name when present, otherwise null.
 */
const identifierName = (value: unknown): string | null => {
  if (!isNode(value)) return null
  const isIdentifier = value.type === 'Identifier'
  if (!isIdentifier) return null
  const { name } = value

  return isString(name) ? name : null
}

/**
 * Reads the static member name (`items.map` yields `map`).
 * @param value Member expression whose property identifier is read.
 * @returns Property name when static, otherwise null.
 */
export const memberName = (value: Node): string | null => {
  const { property } = value
  if (!isNode(property)) return null
  const isIdentifier = property.type === 'Identifier'
  if (!isIdentifier) return null
  const { name } = property

  return isString(name) ? name : null
}

/**
 * Reads the callee name from a global identifier or member expression.
 * @param value Callee node inspected as identifier or member access.
 * @returns Resolved callee name, or null when it is dynamic.
 */
export const calleeName = (value: unknown): string | null => {
  if (!isNode(value)) return null
  const isIdentifier = value.type === 'Identifier'
  if (isIdentifier) return identifierName(value)
  const isMember = value.type === 'MemberExpression'
  if (!isMember) return null

  return memberName(value)
}
