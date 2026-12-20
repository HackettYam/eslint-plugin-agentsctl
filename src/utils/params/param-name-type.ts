/**
 * Reads the simple type reference annotated on a pattern, ignoring literals, unions and
 *  qualified names.
 * @file param-name-type.ts
 */

import { isNode, type Node } from '../components/node.js'

/**
 * Checks whether a node carries the given AST type string.
 * @param value Candidate node whose `type` field is compared.
 * @param kind AST type string that the node must match.
 * @returns True when the node type equals `kind`.
 */
const isTypeNode = (value: unknown, kind: string): value is Node => {
  if (!isNode(value)) return false
  const { type } = value

  return type === kind
}

/**
 * Reads the simple type reference annotated on a pattern, or null for other annotation shapes.
 * @param pattern Pattern node whose type annotation is inspected.
 * @returns Referenced type name, or null when it is not a plain identifier reference.
 */
export const typeNameOf = (pattern: Node): string | null => {
  const { typeAnnotation: annotation } = pattern
  if (!isNode(annotation)) return null
  const { typeAnnotation: inner } = annotation
  const isTypeReference = isTypeNode(inner, 'TSTypeReference')
  if (!isTypeReference) return null
  const { typeName } = inner
  const isIdentifier = isTypeNode(typeName, 'Identifier')
  if (!isIdentifier) return null

  return typeName.name as string
}
