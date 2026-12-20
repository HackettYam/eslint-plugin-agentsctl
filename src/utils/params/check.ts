/**
 * Reports destructured signatures in declared functions and attaches the fix that moves the
 *  pattern into the body.
 * @file check.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'
import { isNull, isUndefined } from '../predicates.js'

import { destructuredParamsOf } from './destructured.js'
import { paramFixOf } from './fix.js'

/**
 * Reports the first destructured parameter of a declared function and attaches the signature fix.
 * @param context Rule context used to report and to read the source tokens.
 * @param fn Declared function node whose params are checked for a destructuring pattern.
 */
export const checkSignature = (context: Rule.RuleContext, fn: Rule.Node): void => {
  const params = destructuredParamsOf(fn)
  const [first] = params
  const isMissing = isUndefined(first)
  if (isMissing) return
  const fix = paramFixOf(
    context,
    asLooseNode(fn),
    params,
  )
  const isMissingFix = isNull(fix)
  if (isMissingFix) {
    context.report({ messageId: 'destructured', node: first.pattern })

    return
  }
  context.report({
    fix,
    messageId: 'destructured',
    node: first.pattern,
  })
}
