/**
 * Walks the loose AST by pushing a node's children onto an explicit stack, skipping the
 *  `parent` link.
 * @file walk.ts
 */

import { isNode, type Node } from '../components/node.js'

/**
 * Pushes every transitable AST child of a node onto the walk stack, flattening arrays and skipping
 *  `parent`.
 * @param node AST node whose own enumerable fields are scanned for child nodes.
 * @param stack Explicit traversal stack that receives the discovered children.
 */
export const pushChildren = (node: Node, stack: Node[]): void => {
  for (const [key, child] of Object.entries(node)) {
    const isParentKey = key === 'parent'
    if (isParentKey) continue
    if (Array.isArray(child)) {
      stack.push(...child.filter(isNode))
    } else if (isNode(child)) {
      stack.push(child)
    }
  }
}
