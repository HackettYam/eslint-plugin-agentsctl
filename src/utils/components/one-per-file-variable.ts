/**
 * Find component functions inside declarator initializers, treating `memo` and `forwardRef`
 *  wrappers as one candidate.
 * @file one-per-file-variable.ts
 */

import type { Rule } from 'eslint'

import { isTraversalKey } from '../ast/traversal.js'

import {
  asReportNode,
  isNode,
  type Node,
} from './node.js'
import { isComponent } from './one-per-file-component.js'
import { fnName } from './one-per-file-name.js'
import { isFnLike, type FnLikeNode } from './one-per-file-types.js'

/**
 * Collect the outermost function nodes of an initializer, stopping descent at each function.
 * @param node Initializer subtree; arrays and object fields are walked while `parent` links are
 *  skipped.
 * @param out Accumulator array that receives each outer function once, preserving discovery order.
 */
const outerFns = (node: unknown, out: FnLikeNode[]): void => {
  if (Array.isArray(node)) {
    node.forEach((child) => {
      outerFns(child, out)
    })

    return
  }
  if (!isNode(node)) return
  if (isFnLike(node)) {
    out.push(node)

    return
  }
  for (const [key, child] of Object.entries(node)) {
    if (!isTraversalKey(key)) outerFns(child, out)
  }
}

/**
 * Resolve the component functions declared by one variable declarator initializer.
 * @param declaration Variable declarator node; its `init` is scanned for outer functions and each
 *  candidate is tested with the declarator name.
 * @returns Component function nodes from the initializer, empty when none match the component
 *  predicate.
 */
const variableComponents = (declaration: Node): Rule.Node[] => {
  const fns: FnLikeNode[] = []
  outerFns(declaration.init, fns)

  return (
    fns
      .filter((fn) => isComponent(fn, fnName(fn, declaration)))
      .map((fn) => asReportNode(fn))
  )
}

export { variableComponents }
