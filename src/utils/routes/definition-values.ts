/**
 * Provides the pure JSX value predicates of the `route-composition-only` contract: root node
 *  (element or fragment), plain prop value (literal, nested JSX, binding) and leaf child of the
 *  composition. The guards consuming them live in `definition-elements.ts` and
 *  `definition-composition.ts`.
 * @file definition-values.ts
 */

import { isNode, type Node } from '../components/node.js'
import { isNullish } from '../predicates.js'

/**
 * Checks whether a node is a JSX root: element or fragment.
 * @param node AST node tested for the two JSX root types.
 * @returns `true` for `JSXElement` and `JSXFragment` nodes.
 */
export const isJsxRoot = (node: Node): boolean => (
  node.type === 'JSXElement' || node.type === 'JSXFragment'
)

/**
 * Accepts a JSX prop or child value that carries no inline logic.
 * @param value Value node accepted as literal, JSX root or plain identifier
 *  binding.
 * @returns `true` for literals, nested JSX, bindings and empty expression
 *  containers.
 */
export const isPlainJsxValue = (value: Node): boolean => {
  const isContainer = value.type === 'JSXExpressionContainer'
  if (!isContainer) return isJsxRoot(value) || value.type === 'Literal'
  const { expression } = value
  const isEmptyContainer = isNullish(expression)
  if (isEmptyContainer) return true
  const isPlainBinding = isNode(expression) && expression.type === 'Identifier'
  const isNestedJsx = isNode(expression) && isJsxRoot(expression)

  return isPlainBinding || isNestedJsx
}

/**
 * Decides whether a JSX child is a leaf of the composition: text or a binding
 *  container.
 * @param child Child node checked for text or a plain expression container.
 * @returns `true` for text and binding containers; nested JSX is walked
 *  elsewhere.
 */
export const isPlainJsxChild = (child: Node): boolean => {
  const isText = child.type === 'JSXText'
  if (isText) return true
  const isPlainContainer = child.type === 'JSXExpressionContainer' && isPlainJsxValue(child)

  return isPlainContainer
}
