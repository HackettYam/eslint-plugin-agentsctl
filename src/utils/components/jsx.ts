/**
 * Detect JSX anywhere inside a subtree so guards can identify render-only components.
 * @file jsx.ts
 */

import { SKIP_KEYS } from '../ast/traversal.js'

import { isNode } from './node.js'

/**
 * Search a node, array or loose value for any JSX element or fragment.
 * @param node Subtree to scan; arrays are checked element by element and object fields are visited
 *  except traversal skip keys.
 * @returns True when at least one JSX element or fragment exists, false for pure logic subtrees.
 */
export function containsJsx(node: unknown): boolean {
  if (Array.isArray(node)) {
    return node.some(containsJsx)
  }
  if (!isNode(node)) {
    return false
  }
  const { type } = node
  const isJsxRoot = type === 'JSXElement' || type === 'JSXFragment'
  if (isJsxRoot) {
    return true
  }

  return Object.entries(node).some(([key, child]) => !SKIP_KEYS.has(key) && containsJsx(child))
}

/**
 * Detect a function used directly as a JSX attribute value, the shape of an inline prop callback.
 * @param node Candidate function node; its parent must be a `JSXExpressionContainer` whose own
 *  parent is a `JSXAttribute`.
 * @returns True for direct attribute callbacks, false for render-prop children and unrelated
 *  functions.
 */
export function isJsxPropCallbackValue(node: unknown): boolean {
  if (!isNode(node)) {
    return false
  }
  const { parent: container } = node
  const isContainer = isNode(container) && container.type === 'JSXExpressionContainer'
  if (!isContainer) {
    return false
  }
  const { parent: owner } = container

  return isNode(owner) && owner.type === 'JSXAttribute'
}
