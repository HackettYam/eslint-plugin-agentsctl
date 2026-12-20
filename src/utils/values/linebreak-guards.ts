/**
 * Applies the shared `no-value-linebreak` guards that wrap spanning values or collapse breaks
 *  beside anchors. The fixes live in `linebreak-fixes.ts` and the span predicates in
 *  `linebreak-span.ts`.
 * @file linebreak-guards.ts
 */

import type { AST, Rule } from 'eslint'

import { isAfterLine } from '../ast/range.js'
import { isNull } from '../predicates.js'

import { gapToSpaceFix, wrapValueFix } from './linebreak-fixes.js'
import {
  CHAIN_TYPES,
  SPAN_TYPES,
  isChainBroken,
  isParenWrapped,
  isSpanningValue,
  type ValueCheck,
  type ValueLinebreakCheck,
} from './linebreak.js'

/**
 * Reports a wrapped value whose parentheses hug it instead of standing on their own lines.
 * @param context Rule context used to inspect the tokens inside the wrap.
 * @param open Opening parenthesis token whose line placement is enforced.
 * @param value Wrapped value node used to find the closing boundary.
 */
function reportWrapHug(context: Rule.RuleContext, open: AST.Token, value: Rule.Node): void {
  const { sourceCode } = context
  const inside = sourceCode.getTokenAfter(open)
  const last = sourceCode.getLastToken(value)
  const close = sourceCode.getTokenAfter(value)
  const hasTokens = !isNull(inside) && !isNull(last) && !isNull(close)
  if (!hasTokens) return
  const isOpenHug = !isAfterLine(open, inside)
  const isCloseHug = !isAfterLine(last, close)
  const isCleanWrap = !isOpenHug && !isCloseHug
  if (isCleanWrap) return
  context.report({
    fix: (fixer) => {
      const fixes: Rule.Fix[] = []
      if (isOpenHug) fixes.push(fixer.insertTextAfter(open, '\n'))
      if (isCloseHug) fixes.push(fixer.insertTextBefore(close, '\n'))

      return fixes
    },
    messageId: 'wrapLines',
    node: value,
  })
}

/**
 * Wraps a multiline value whose node type requires it and verifies existing wraps hug cleanly.
 * @param context Rule context supplying source tokens and the report sink.
 * @param check Anchor, first token and value node describing the span under inspection.
 */
export function checkValue(context: Rule.RuleContext, check: ValueCheck): void {
  const { first, value } = check
  const isSpanning = isSpanningValue(
    context,
    check.anchor,
    value,
  )
  if (!isSpanning) return
  const isWrapped = (
    first.value === '(' && isParenWrapped(
      context,
      first,
      value,
    )
  )
  if (isWrapped) {
    reportWrapHug(
      context,
      first,
      value,
    )

    return
  }
  const isSpanType = SPAN_TYPES.has(value.type)
  const isBrokenChain = CHAIN_TYPES.has(value.type) && isChainBroken(context, value)
  const mustWrap = isSpanType || isBrokenChain
  if (!mustWrap) return
  context.report({
    fix: wrapValueFix(
      context,
      first,
      value,
    ),
    messageId: 'wrapValue',
    node: value,
  })
}

/**
 * Reports a break beside the anchor and otherwise forwards the value to the span check.
 * @param context Rule context supplying source tokens and the report sink.
 * @param check Check carrying the anchor, first token, value and report message id.
 */
export function checkValueLinebreak(context: Rule.RuleContext, check: ValueLinebreakCheck): void {
  const {
    anchor,
    first,
    value,
  } = check
  const isBesideBreak = isAfterLine(anchor, first)
  if (isBesideBreak) {
    context.report({
      fix: gapToSpaceFix(
        context,
        anchor,
        first,
      ),
      messageId: check.besideMessageId,
      node: value,
    })

    return
  }
  checkValue(context, {
    anchor,
    first,
    value,
  })
}
