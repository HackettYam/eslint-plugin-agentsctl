/**
 * Groups the token-anchored guards for arrow bodies, returns, spreads, JSX containers and
 *  ternary branches. The shared value guard lives in `linebreak-guards.ts`.
 * @file linebreak-guards-token.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { isAfterLine } from '../ast/range.js'
import { asLooseNode } from '../components/node.js'
import { isNull, isNullish } from '../predicates.js'

import { checkValue, checkValueLinebreak } from './linebreak-guards.js'
import { isNotOpenParen } from './linebreak.js'

/**
 * Checks an arrow's expression body for a break after `=>` or an unwrapped multiline span.
 * @param context Rule context supplying the tokens around the arrow body.
 * @param holder Arrow function node whose expression body is inspected; block bodies are skipped.
 */
export function checkArrowBody(context: Rule.RuleContext, holder: unknown): void {
  const { sourceCode } = context
  const { body } = asLooseNode(holder)
  const isBlockBody = typeOf(body) === 'BlockStatement'
  const isMissingBody = isNullish(body) || isBlockBody
  if (isMissingBody) return
  const bodyNode = body as Rule.Node
  const arrowToken = sourceCode.getTokenBefore(bodyNode, isNotOpenParen)
  if (!arrowToken) return
  const first = sourceCode.getTokenAfter(arrowToken)
  if (!first) return
  if (isAfterLine(arrowToken, first)) return
  checkValue(context, {
    anchor: arrowToken,
    first,
    value: bodyNode,
  })
}

/**
 * Checks a return argument for a break after the keyword or an unwrapped multiline span.
 * @param context Rule context supplying the return keyword and its following token.
 * @param holder Return statement node whose argument is inspected.
 */
export function checkReturnStatement(context: Rule.RuleContext, holder: unknown): void {
  const { sourceCode } = context
  const { argument } = asLooseNode(holder)
  const isMissingArgument = isNullish(argument)
  if (isMissingArgument) return
  const argumentNode = argument as Rule.Node
  const { parent } = argumentNode
  if (isNull(parent)) return
  const returnToken = sourceCode.getFirstToken(parent)
  if (!returnToken) return
  const first = sourceCode.getTokenAfter(returnToken)
  if (!first) return
  checkValueLinebreak(context, {
    anchor: returnToken,
    besideMessageId: 'noWrapReturn',
    first,
    value: argumentNode,
  })
}

/**
 * Checks a spread argument for a break after `...` or a multiline span that needs a wrap.
 * @param context Rule context supplying the spread token and its following token.
 * @param holder Spread element node whose argument expression is inspected.
 */
export function checkSpreadArgument(context: Rule.RuleContext, holder: unknown): void {
  const { sourceCode } = context
  const { argument } = asLooseNode(holder)
  const isMissingArgument = isNullish(argument)
  if (isMissingArgument) return
  const argumentNode = argument as Rule.Node
  const spreadToken = sourceCode.getFirstToken(holder as Rule.Node)
  if (!spreadToken) return
  const first = sourceCode.getTokenAfter(spreadToken)
  if (!first) return
  checkValueLinebreak(context, {
    anchor: spreadToken,
    besideMessageId: 'noWrapSpread',
    first,
    value: argumentNode,
  })
}

/**
 * Checks a JSX container for a break after `{` or a span that needs wrapping.
 * @param context Rule context supplying the opening brace and following token.
 * @param holder JSX expression container node whose inner expression is inspected.
 */
export function checkJsxContainer(context: Rule.RuleContext, holder: unknown): void {
  const { sourceCode } = context
  const { expression } = asLooseNode(holder)
  const isMissingExpression = isNullish(expression)
  if (isMissingExpression) return
  const isEmpty = (expression as { type?: string }).type === 'JSXEmptyExpression'
  if (isEmpty) return
  const expressionNode = expression as Rule.Node
  const openBrace = sourceCode.getFirstToken(holder as Rule.Node)
  if (!openBrace) return
  const first = sourceCode.getTokenAfter(openBrace)
  if (!first) return
  checkValue(context, {
    anchor: openBrace,
    first,
    value: expressionNode,
  })
}

/**
 * Checks one ternary branch for an unwrapped multiline span beside its operator token.
 * @param context Rule context supplying the operator token before the branch.
 * @param branch Left or right branch expression of the conditional being inspected.
 */
export function checkConditionalBranch(context: Rule.RuleContext, branch: unknown): void {
  const { sourceCode } = context
  const isMissingBranch = isNullish(branch)
  if (isMissingBranch) return
  const branchNode = branch as Rule.Node
  const operatorToken = sourceCode.getTokenBefore(branchNode, isNotOpenParen)
  if (!operatorToken) return
  const first = sourceCode.getTokenAfter(operatorToken)
  if (!first) return
  checkValue(context, {
    anchor: operatorToken,
    first,
    value: branchNode,
  })
}
