/**
 * Check leaf statements of a component body: declarations, bare expressions and render
 *  returns.
 * @file guard-leaf.ts
 */

import type { Rule } from 'eslint'

import {
  asArray,
  isDefined,
  isNullish,
} from '../predicates.js'

import {
  isAtom,
  isAtomLiteral,
  isRenderReturn,
} from './detect.js'
import { isHookCallee, rootedInHookCall } from './hooks.js'
import { isNode, type Node } from './node.js'

/**
 * Decide whether a variable declarator stays inside the render-only profile.
 * @param declarator Variable declarator with `id` and `init`; untyped bindings, hook-rooted inits,
 *  identifier destructuring and pure atoms pass.
 * @returns True when the initializer is render-safe, false when it needs computation that belongs
 *  in a controller.
 */
const isAllowedDeclarator = (declarator: Node): boolean => {
  const { id, init } = declarator
  const isUntypedBinding = isNullish(init)
  if (isUntypedBinding) {
    return true
  }
  if (isHookCallee(init) || rootedInHookCall(init)) {
    return true
  }
  const idType = (id as Node | undefined)?.type
  const isDestructuredBinding = idType === 'ObjectPattern' || idType === 'ArrayPattern'
  if (isDestructuredBinding) {
    return (init as Node | undefined)?.type === 'Identifier'
  }

  return isAtom(init) || isAtomLiteral(init)
}

/**
 * Report mutable state and non-render declarators inside a component body.
 * @param context Rule context that emits `logic` for non-`const` declarations and `derived` for
 *  rejected declarators.
 * @param statement `VariableDeclaration` visited in the body; every declarator is checked when the
 *  kind is `const`.
 */
const checkDeclarations = (context: Rule.RuleContext, statement: Node): void => {
  const isMutableState = statement.kind !== 'const'
  if (isMutableState) {
    context.report({ messageId: 'logic', node: statement })

    return
  }
  const declarators = asArray(statement.declarations)
  for (const declarator of declarators) {
    if (isNode(declarator) && !isAllowedDeclarator(declarator)) {
      context.report({ messageId: 'derived', node: declarator })
    }
  }
}

/**
 * Allow only direct hook calls as standalone expressions and report every other statement.
 * @param context Rule context that receives the `logic` report for a bare expression that is not a
 *  hook call.
 * @param statement `ExpressionStatement` from the body; its expression must be a `CallExpression`
 *  with a hook callee.
 */
const checkExpressionStatement = (context: Rule.RuleContext, statement: Node): void => {
  const expression = statement.expression as Node | undefined
  const isDirectHookCall = expression?.type === 'CallExpression' && isHookCallee(expression.callee)
  if (isDirectHookCall) {
    return
  }
  context.report({ messageId: 'logic', node: statement })
}

/**
 * Require component returns to hold render output and report any computed value.
 * @param context Rule context that emits `logic` when the returned argument fails the render check.
 * @param statement `ReturnStatement` from the body; a missing argument stays legal while a present
 *  one must be render-shaped.
 */
const checkReturn = (context: Rule.RuleContext, statement: Node): void => {
  const { argument } = statement
  const hasRenderArgument = isDefined(argument)
  if (hasRenderArgument && !isRenderReturn(argument)) {
    context.report({ messageId: 'logic', node: statement })
  }
}

export {
  checkDeclarations,
  checkExpressionStatement,
  checkReturn,
}
