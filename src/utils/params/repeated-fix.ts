/**
 * Composes the fix for `prefer-param-destructuring`: declares the repeated properties once at
 *  the top of the body and rewrites every read with its local name. Names stay safe: no
 *  shadowing and no keywords.
 * @file repeated-fix.ts
 */

import type { Rule, Scope } from 'eslint'

import {
  asLooseNode,
  asReportNode,
  isNode,
} from '../components/node.js'
import { isGreaterThan, isNull } from '../predicates.js'

import { bodyEditOf } from './fix-body.js'
import { localNameOf } from './repeated-name.js'
import { takenNamesOf } from './repeated-scope.js'
import type {
  FixFactory,
  RepeatedGroup,
  RepeatedPlan,
} from './repeated-types.js'

/**
 * Builds one fix plan per repeated group, assigning a unique local name to each.
 * @param groups Repeated property groups that the fix has to declare locally.
 * @param taken Mutable set of names already in use; each chosen name is added to
 *  it.
 * @returns Fix plans pairing every group with the local name it will bind.
 */
const plansOf = (groups: RepeatedGroup[], taken: Set<string>): RepeatedPlan[] => {
  const plans: RepeatedPlan[] = []
  for (const group of groups) {
    const localName = localNameOf(
      group.propertyName,
      group.paramName,
      taken,
    )
    taken.add(localName)
    plans.push({ group, localName })
  }

  return plans
}

/**
 * Formats the destructuring entry for a fix plan, eliding the alias when
 *  names match.
 * @param plan Fix plan whose property and local names shape the emitted entry.
 * @returns Either `prop` or `prop: local`, depending on whether both names
 *  match.
 */
const entryOf = (plan: RepeatedPlan): string => {
  const isSameName = plan.localName === plan.group.propertyName

  return isSameName ? plan.group.propertyName : `${plan.group.propertyName}: ${plan.localName}`
}

/**
 * Groups the destructuring declarations by their parameter variable.
 * @param plans Fix plans that pair each repeated group with a local name.
 * @returns One `const { ... }` declaration per parameter variable.
 */
const declarationsOf = (plans: RepeatedPlan[]): string[] => {
  const byParam = new Map<Scope.Variable, string[]>()
  for (const plan of plans) {
    const entries = byParam.get(plan.group.paramVariable) ?? []
    entries.push(entryOf(plan))
    byParam.set(plan.group.paramVariable, entries)
  }
  const declarations: string[] = []
  for (const [variable, entries] of byParam) {
    declarations.push(`const { ${entries.join(', ')} } = ${variable.name}`)
  }

  return declarations
}

/**
 * Checks whether any read carries a comment the replacement would drop.
 * @param context Rule context that exposes the comment queries.
 * @param group Repeated property group whose accesses are inspected.
 * @returns True when a read holds an inner comment, so the fix is skipped.
 */
const hasInnerComment = (context: Rule.RuleContext, group: RepeatedGroup): boolean => {
  for (const access of group.accesses) {
    const member = asReportNode(access)
    const comments = context.sourceCode.getCommentsInside(member)
    const hasComments = isGreaterThan(comments.length, 0)
    if (hasComments) return true
  }

  return false
}

/**
 * Builds the fixer that declares repeated properties once at the body top.
 * @param context Rule context used to gather taken names and edit ranges.
 * @param fn Function node whose body receives the destructuring.
 * @param groups Repeated property groups the fix has to declare.
 * @returns Fix factory, or `null` for a missing block body or inner comments.
 */
export const repeatedFixOf = (
  context: Rule.RuleContext,
  fn: Rule.Node,
  groups: RepeatedGroup[],
): FixFactory | null => {
  const taken = takenNamesOf(context, fn)
  const plans = plansOf(groups, taken)
  const hasComment = groups.some((group) => hasInnerComment(context, group))
  if (hasComment) return null
  const declarations = declarationsOf(plans)
  const { body } = asLooseNode(fn)
  const isBlock = isNode(body) && body.type === 'BlockStatement'
  if (!isBlock) return null
  const bodyEdit = bodyEditOf(
    context,
    body,
    declarations,
  )
  const isMissingBody = isNull(bodyEdit)
  if (isMissingBody) return null

  return (fixer) => [
    fixer.replaceTextRange(bodyEdit.range, bodyEdit.text),
    ...plans.flatMap(
      (plan) => plan.group.accesses.map(
        (access) => fixer.replaceText(asReportNode(access), plan.localName),
      ),
    ),
  ]
}
