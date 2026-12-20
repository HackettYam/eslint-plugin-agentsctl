/**
 * Rule runner of the composition guard (`rules/no-inline-rules`): a `config` member call in
 *  the ESLint composition file walks its object arguments and every inline `rules` block
 *  reports at the argument node. The key guard lives in `inline-rules.ts`.
 * @file inline-rules-check.ts
 */

import type { Rule } from 'eslint'

import { isRulesKey } from './inline-rules.js'

/**
 * Reports the inline `rules` blocks of one composition router call: only the object
 *  arguments are walked, and each offending block reports at the argument node.
 * @param context Rule context that reports the findings.
 * @param node Call node visited in the composition file.
 */
export const reportInlineRules = (context: Rule.RuleContext, node: Rule.Node): void => {
  const isRouterCall = node.type === 'CallExpression'
  if (!isRouterCall) return
  const { arguments: args, callee } = node
  const isCompositionRouter = (
    callee.type === 'MemberExpression'
    && callee.property.type === 'Identifier'
    && callee.property.name === 'config'
  )
  if (!isCompositionRouter) return
  for (const argument of args) {
    const hasInlineRulesBlock = (
      argument.type === 'ObjectExpression'
      && argument.properties.some(isRulesKey)
    )
    if (hasInlineRulesBlock) {
      context.report({ messageId: 'inlineRules', node: argument })
    }
  }
}
