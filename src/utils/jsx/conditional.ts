/**
 * Detects which branch of a ternary or logical expression renders JSX, deciding whether the
 *  render stays inline.
 * @file conditional.ts
 */

import { containsJsx } from '../components/jsx.js'
import { isNode, type Node } from '../components/node.js'
import { isUndefined } from '../predicates.js'

/**
 * Checks whether any branch of a conditional renders JSX.
 * @param node Conditional or logical node whose consequent, alternate and right branches are
 *  inspected.
 * @returns True when at least one defined branch contains JSX.
 */
const hasJsxBranch = (node: Node): boolean => {
  const branches: unknown[] = [
    node.consequent,
    node.alternate,
    node.right,
  ]
  const rendered = branches.filter((branch) => !isUndefined(branch))

  return rendered.some((branch) => containsJsx(branch))
}

/**
 * Checks whether any ancestor of a node is a JSX element or fragment.
 * @param node AST node whose parent chain is walked upward.
 * @returns True when a JSX ancestor encloses the node.
 */
const hasJsxAncestor = (node: Node): boolean => {
  const { parent } = node
  if (!isNode(parent)) return false
  const isJsx = parent.type === 'JSXElement' || parent.type === 'JSXFragment'

  return isJsx || hasJsxAncestor(parent)
}

/**
 * Checks whether a ternary is the component's own render decision, returned outside any JSX tree.
 * @param node Conditional node inspected through its parent statement.
 * @returns True when the ternary is returned directly, outside JSX.
 */
const isOwnRenderDecision = (node: Node): boolean => {
  const isConditional = node.type === 'ConditionalExpression'
  if (!isConditional) return false
  if (hasJsxAncestor(node)) return false
  const { parent } = node
  if (!isNode(parent)) return false

  return parent.type === 'ReturnStatement'
}

export { hasJsxBranch, isOwnRenderDecision }
