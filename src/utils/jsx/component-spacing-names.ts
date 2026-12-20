/**
 * Classifies JSX names as React components by PascalCase or member form, leaving DOM tags and
 *  fragments out of the pair.
 * @file component-spacing-names.ts
 */

import { isNode, type Node } from '../components/node.js'

/**
 * Checks whether a JSX name is a component, either a member expression or a PascalCase identifier.
 * @param value JSX name node inspected as a member expression or identifier.
 * @returns True for member expressions and identifiers starting with an uppercase letter.
 */
const isComponentName = (value: unknown): boolean => {
  if (!isNode(value)) return false
  const { type } = value
  const isMember = type === 'JSXMemberExpression'
  if (isMember) return true
  const isIdentifier = type === 'JSXIdentifier'
  if (!isIdentifier) return false
  const { name } = value
  const isString = typeof name === 'string'

  return isString && (/^[A-Z]/u).test(name)
}

/**
 * Checks whether a node is a JSX element whose opening name resolves to a component.
 * @param value Candidate node examined as a `JSXElement` with an opening element.
 * @returns True when the element opens with a component name, excluding fragments.
 */
export const isComponentElement = (value: unknown): value is Node => {
  if (!isNode(value)) return false
  const isElement = value.type === 'JSXElement'
  if (!isElement) return false
  const { openingElement } = value
  if (!isNode(openingElement)) return false

  return isComponentName(openingElement.name)
}
