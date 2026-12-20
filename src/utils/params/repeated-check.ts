/**
 * Reports parameter properties read twice or more under `prefer-param-destructuring` and
 *  attaches the fix (single declaration plus local names).
 * @file repeated-check.ts
 */

import type { Rule } from 'eslint'

import { asReportNode } from '../components/node.js'
import { isNull, isUndefined } from '../predicates.js'

import { repeatedGroupsOf } from './repeated-census.js'
import { repeatedFixOf } from './repeated-fix.js'
import type { RepeatedPayload, RepeatedReport } from './repeated-report-types.js'
import type {
  FixFactory,
  RepeatedGroup,
  VariableResolver,
} from './repeated-types.js'

/**
 * Builds the report payload for a repeated group from its first access.
 * @param first Repeated group whose first access provides the report node and
 *  label.
 * @returns Payload with the readable `param.property` label and the node to
 *  report, or `null` when no access exists.
 */
const payloadOf = (first: RepeatedGroup): RepeatedPayload | null => {
  const {
    accesses: [firstAccess],
    paramName,
    propertyName,
  } = first
  const isMissingAccess = isUndefined(firstAccess)
  if (isMissingAccess) return null

  return {
    data: { access: `${paramName}.${propertyName}` },
    node: asReportNode(firstAccess),
  }
}

/**
 * Emits the repeated-property report, attaching the fix when one exists.
 * @param context Rule context that receives the report call.
 * @param report Report payload with the access label and target node.
 * @param fix Fix factory, or `null` when the body cannot be rewritten.
 */
const emitOf = (
  context: Rule.RuleContext,
  report: RepeatedReport,
  fix: FixFactory | null,
): void => {
  const isMissingFix = isNull(fix)
  if (isMissingFix) {
    context.report(report)

    return
  }
  context.report({ ...report, fix })
}

/**
 * Reports the first repeated group with the fix computed for the whole body.
 * @param context Rule context used to build the report and its fix.
 * @param fn Function node whose repeated property reads are reported.
 * @param groups Repeated property groups detected in the function.
 */
const reportOf = (
  context: Rule.RuleContext,
  fn: Rule.Node,
  groups: RepeatedGroup[],
): void => {
  const [first] = groups
  const isMissingGroup = isUndefined(first)
  if (isMissingGroup) return
  const payload = payloadOf(first)
  const isMissingPayload = isNull(payload)
  if (isMissingPayload) return
  const fix = repeatedFixOf(
    context,
    fn,
    groups,
  )
  const report: RepeatedReport = { ...payload, messageId: 'repeated' }
  emitOf(
    context,
    report,
    fix,
  )
}

/**
 * Guards one declared function and reports its repeated property reads.
 * @param context Rule context used to resolve scopes and report findings.
 * @param fn Function declaration or expression under inspection.
 * @param resolver Variable resolver that maps reads to their declarations.
 */
export const checkRepeatedAccesses = (
  context: Rule.RuleContext,
  fn: Rule.Node,
  resolver: VariableResolver,
): void => {
  const groups = repeatedGroupsOf(
    context,
    fn,
    resolver,
  )
  reportOf(
    context,
    fn,
    groups,
  )
}
