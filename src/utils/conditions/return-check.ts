/**
 * Return-position check of the loose-conditional rule (`rules/no-loose-conditionals`): a
 *  `return` that hands back a bare comparison reports ONCE per statement, unless the owner
 *  already names the condition (a predicate name or a `: boolean` annotation) — the return
 *  is the origin of the endorsed pattern.
 * @file return-check.ts
 */

import type { Rule } from 'eslint'

import { isNull } from '../predicates.js'

import { isPredicateOwner, namedOwnerOf } from './owner.js'
import { hasLooseComparison } from './test-walk.js'

/**
 * Checks one return statement: a bare comparison argument reports `returnLoose` unless the
 *  statement's named owner is a predicate (the endorsed pattern definition itself).
 * @param context Rule context that reports the findings.
 * @param node Return statement node whose argument is checked.
 */
export const checkReturnCondition = (
  context: Rule.RuleContext,
  node: Rule.Node,
): void => {
  const { argument } = node as { argument?: Rule.Node | null }
  if (!argument) {
    return
  }

  const loose = hasLooseComparison(argument)
  if (!loose) {
    return
  }

  const owner = namedOwnerOf(node)
  const predicateOwner = !isNull(owner) && isPredicateOwner(owner.fn, owner.name)
  if (predicateOwner) {
    return
  }

  context.report({ messageId: 'returnLoose', node })
}
