/**
 * Test and return position walk (`no-loose-conditionals`): classifiers of the
 *  test-to-comparison path and detection of loose comparisons in returns (without crossing
 *  function boundaries). The visitors live in the rule, while this module owns the
 *  classification mechanics and the return walk. Surface split by responsibility: the direct
 *  comparison classifiers live in `test-walk-comparison` and the transparent wrappers in
 *  `test-walk-wrappers`, re-exported here so the original path keeps resolving for the rules.
 * @file test-walk.ts
 */

import type { Rule } from 'eslint'

import { unwrapExpression } from '../ast/traversal.js'
import { isDefined } from '../predicates.js'

import { isComparison } from './test-walk-comparison.js'
import { isLogicalChain, isNegationWrapper } from './test-walk-wrappers.js'

export { isComparison } from './test-walk-comparison.js'

export { isLogicalChain, isNegationWrapper } from './test-walk-wrappers.js'

/**
 * Non-null wrapper child (narrowing to resume the walk).
 * @param child Candidate child carried by the wrapper.
 * @returns True when the child node is present.
 */
export const hasChild = (child: Rule.Node | null | undefined): child is Rule.Node => (
  isDefined(child)
)

/**
 * Loose comparison (direct or nested) in the return argument? The path
 *  matches the test walk: logical chains, negations and transparent
 *  wrappers, never crossing function boundaries.
 * @param node Return argument scanned for a loose comparison.
 * @returns True when a comparison sits anywhere on that path.
 */
export const hasLooseComparison = (node: Rule.Node): boolean => {
  if (isComparison(node)) return true
  if (isLogicalChain(node)) {
    return (
      hasLooseComparison(node.left as Rule.Node)
      || hasLooseComparison(node.right as Rule.Node)
    )
  }
  if (isNegationWrapper(node)) {
    return hasLooseComparison(node.argument as Rule.Node)
  }
  const inner = unwrapExpression(node)

  return hasChild(inner) && hasLooseComparison(inner)
}
