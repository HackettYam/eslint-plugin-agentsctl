/**
 * Test-position visitor of the loose-conditional walk (`rules/no-loose-conditionals`): the
 *  recursive descent from a condition test down to the inline comparisons it reports. Only
 *  transparent wrappers and logical chains or negations qualify, while a comparison nested
 *  inside ANOTHER comparison, or a function body, stops the traversal.
 * @file test-visit.ts
 */

import type { Rule } from 'eslint'

import { unwrapExpression } from '../ast/traversal.js'
import { isNullish } from '../predicates.js'

import {
  hasChild,
  isComparison,
  isLogicalChain,
  isNegationWrapper,
} from './test-walk.js'

/**
 * Walks from the test down to the comparison: a comparison reports `loose` (once per
 *  comparison), chains and negations recurse into their operands and transparent wrappers
 *  unwrap; anything else stops the traversal.
 * @param context Rule context that reports the findings.
 * @param node Test node whose comparison subtree is visited.
 */
export const visitTestComparison = (
  context: Rule.RuleContext,
  node: Rule.Node,
): void => {
  if (isComparison(node)) {
    context.report({ messageId: 'loose', node })

    return
  }
  if (isLogicalChain(node)) {
    visitTestComparison(context, node.left as Rule.Node)
    visitTestComparison(context, node.right as Rule.Node)

    return
  }
  if (isNegationWrapper(node)) {
    visitTestComparison(context, node.argument as Rule.Node)

    return
  }
  const inner = unwrapExpression(node)
  if (hasChild(inner)) visitTestComparison(context, inner)
}

/**
 * Runs the loose-conditional walk over the test of a case (the `switch (true)` idiom):
 *  a default case carries no test and stays out.
 * @param context Rule context that reports the findings.
 * @param node Switch case node whose test is visited.
 */
export const checkCaseTest = (
  context: Rule.RuleContext,
  node: Rule.Node,
): void => {
  const { test: caseTest } = node as { test?: Rule.Node | null }
  if (isNullish(caseTest)) {
    return
  }

  visitTestComparison(context, caseTest)
}
