/**
 * Dispatch body statements of a render-only component through injected block, guard and
 *  callback checks.
 * @file guard-flow.ts
 */

import type { Rule } from 'eslint'

import { asArray } from '../predicates.js'

import { isSimpleCondition } from './detect.js'
import {
  checkDeclarations,
  checkExpressionStatement,
  checkReturn,
} from './guard-leaf.js'
import type { CheckBlockArgs, CheckGuardArgs } from './guard-types.js'
import { isNode, type Node } from './node.js'

/**
 * Validate an `if` guard: simple test condition plus recursively dispatched consequent and
 *  alternate branches.
 * @param args Bundle of rule context, the `IfStatement` and the injected statement dispatcher
 *  reused for both branches.
 */
const checkGuard = (args: CheckGuardArgs): void => {
  const {
    checkStatement: dispatch,
    context,
    statement,
  } = args
  if (!isSimpleCondition(statement.test)) {
    context.report({ messageId: 'condition', node: statement.test as Rule.Node })
  }
  const branches = [statement.consequent, statement.alternate]
  for (const part of branches) {
    if (!isNode(part)) continue
    dispatch(context, part)
  }
}

/**
 * Dispatch every statement inside a `BlockStatement` body through the injected checker.
 * @param args Bundle of rule context, the raw block body and the statement dispatcher applied to
 *  each child.
 */
const checkBlock = (args: CheckBlockArgs): void => {
  const {
    body,
    checkStatement: dispatch,
    context,
  } = args
  const block = body as Node | undefined
  const isBlockStatement = block?.type === 'BlockStatement'
  if (!isBlockStatement) {
    return
  }
  const statements = asArray(block.body)
  for (const statement of statements) {
    dispatch(context, statement)
  }
}

/**
 * Route one body statement to the check that matches its node type and report unsupported logic.
 * @param context Rule context used for reporting and forwarded to every leaf check.
 * @param statement Statement from the component body; blocks, guards, returns, declarations and
 *  expressions have dedicated handlers.
 */
function checkStatement(context: Rule.RuleContext, statement: unknown): void {
  if (!isNode(statement)) return
  switch (statement.type) {
    case 'BlockStatement':
      checkBlock({
        body: statement.body,
        checkStatement,
        context,
      })

      return
    case 'ExpressionStatement':
      checkExpressionStatement(context, statement)

      return
    case 'IfStatement':
      checkGuard({
        checkStatement,
        context,
        statement,
      })

      return
    case 'ReturnStatement':
      checkReturn(context, statement)

      return
    case 'VariableDeclaration':
      checkDeclarations(context, statement)

      return
    default:
      context.report({ messageId: 'logic', node: statement })
  }
}

/**
 * Report an inline arrow or function used directly as a JSX prop value.
 * @param context Rule context that emits the `callback` report on the attribute value.
 * @param node JSX attribute value node; its body is never inspected because the whole inline
 *  function is forbidden.
 */
const checkJsxCallback = (context: Rule.RuleContext, node: Rule.Node): void => {
  context.report({ messageId: 'callback', node })
}

export {
  checkBlock,
  checkJsxCallback,
  checkStatement,
}
