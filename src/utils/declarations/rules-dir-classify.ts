/**
 * Statement classifier of the create-body walk of the rules-directory purity guard
 *  (`rules/rules-dir-purity`): the reports and the statement shapes the create body may
 *  carry — gates (early `if` returns), variable bindings and returns; loops,
 *  try/switch dispatches and expression statements are rule logic.
 * @file rules-dir-classify.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { asLooseNode } from '../components/node.js'
import { asArray } from '../predicates.js'

import type { LooseBodyNode } from './rules-dir-create-types.js'
import { isBlockFunction, isGateIf } from './rules-dir-gates.js'

/**
 * Reports one `logic` finding: a block-bodied function definition inside create.
 * @param context Rule context used to report findings.
 * @param node Node carrying the logic definition.
 */
const reportLogic = (context: Rule.RuleContext, node: unknown): void => {
  context.report({
    data: { kind: 'function' },
    messageId: 'logic',
    node: node as Rule.Node,
  })
}

/**
 * Reports one `statement` finding: a create statement that is neither a gate nor a
 *  return.
 * @param context Rule context used to report findings.
 * @param statement Statement inside create that carries logic.
 */
const reportStatement = (
  context: Rule.RuleContext,
  statement: unknown,
): void => {
  context.report({
    data: { kind: typeOf(statement) },
    messageId: 'statement',
    node: statement as Rule.Node,
  })
}

/**
 * Classifies the declarators of one variable statement: a block-bodied function
 *  initializer is rule logic inside create.
 * @param context Rule context used to report findings.
 * @param statement Variable statement whose declarators are classified.
 */
const classifyDeclarators = (
  context: Rule.RuleContext,
  statement: unknown,
): void => {
  const { declarations } = asLooseNode(statement) as LooseBodyNode
  for (const declarator of asArray(declarations)) {
    const { init } = asLooseNode(declarator) as LooseBodyNode
    const isLogic = isBlockFunction(init)
    if (isLogic) {
      reportLogic(context, declarator)
    }
  }
}

/**
 * Classifies the gate shape of one create statement: the early-return gate passes and any
 *  other statement left (a non-gate `if`, a loop, a try/switch dispatch, an expression
 *  statement) reports.
 * @param context Rule context used to report findings.
 * @param statement Statement tested against the early-return gate shape.
 */
const classifyGate = (context: Rule.RuleContext, statement: unknown): void => {
  const isEarlyReturn = isGateIf(statement)
  if (!isEarlyReturn) {
    reportStatement(context, statement)
  }
}

/**
 * Classifies one create-body statement: gates (early `if` returns), variable bindings and
 *  returns pass; loops, try/switch dispatches and expression statements are rule logic.
 * @param context Rule context used to report findings.
 * @param statement Statement of the create body.
 */
export const classifyStatement = (
  context: Rule.RuleContext,
  statement: unknown,
): void => {
  const type = typeOf(statement)
  const isReturn = type === 'ReturnStatement'
  const isVariable = type === 'VariableDeclaration'
  if (isReturn) {
    return
  }

  if (isVariable) {
    classifyDeclarators(context, statement)

    return
  }

  classifyGate(context, statement)
}
