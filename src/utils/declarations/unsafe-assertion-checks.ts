/**
 * Assertion checks of the `no-unsafe-assertion` rule: the `as` expression keeps the const and
 *  named-shape exemptions while the silent targets (`unknown`/`any`) report, and the angle
 *  bracket `<T>x` form reports unconditionally. The target detection lives in
 *  `unsafe-assertion.ts`.
 * @file unsafe-assertion-checks.ts
 */

import type { Rule } from 'eslint'

import {
  isConstAssertion,
  type TsAssertionNode,
  typeContainsSilent,
} from './unsafe-assertion.js'

/**
 * Checks one `as` expression: the const and named-shape exemptions stay, while a
 *  type-silencing target reports the assertion message.
 * @param context Rule context that reports the finding.
 * @param node As-expression node whose annotation is inspected.
 * @param unsafeOnly When true, only the silent targets report (the total ban is future).
 */
export const checkSilentAssertion = (
  context: Rule.RuleContext,
  node: Rule.Node,
  unsafeOnly: boolean,
): void => {
  const assertion = node as TsAssertionNode
  const isConst = isConstAssertion(assertion)
  if (isConst) return
  const isSilent = typeContainsSilent(assertion.typeAnnotation)
  if (unsafeOnly && !isSilent) return
  context.report({ messageId: 'assertion', node })
}

/**
 * Checks one angle bracket type assertion (`<T>x`): the form always reports the assertion
 *  message.
 * @param context Rule context that reports the finding.
 * @param node Type-assertion node that is reported as is.
 */
export const checkTypeAssertion = (context: Rule.RuleContext, node: Rule.Node): void => {
  context.report({ messageId: 'assertion', node })
}
