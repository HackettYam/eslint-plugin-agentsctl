/**
 * Report module-level types, helpers and hooks while letting components and view classes pass
 *  the `.tsx` guard.
 * @file module-checks.ts
 */

import type { Rule } from 'eslint'

import { asArray } from '../predicates.js'

import { containsJsx } from './jsx.js'
import { isNode, type Node } from './node.js'
import {
  fnName,
  isComponent,
  isFnLike,
} from './one-per-file.js'

/**
 * Decide whether a variable declarator initializes a React component function.
 * @param declarator Variable declarator whose `init` is tested as a function-like node and then
 *  resolved against the component predicate.
 * @returns True when the initializer defines a component, false for helpers, hooks and non-function
 *  values.
 */
const isComponentDeclarator = (declarator: Node): boolean => {
  const { init } = declarator
  if (!isFnLike(init)) return false

  return isComponent(init, fnName(init, declarator))
}

/**
 * Report a module-level interface or type alias as logic that belongs in a `.ts` module.
 * @param context Rule context that emits the `moduleType` report on the type declaration.
 * @param declared Type declaration node from the module body, reported unconditionally because
 *  `.tsx` files must not own types.
 */
const checkTypeDeclaration = (context: Rule.RuleContext, declared: Node): void => {
  context.report({ messageId: 'moduleType', node: declared })
}

/**
 * Allow component function declarations and report helpers or hooks declared at module level.
 * @param context Rule context that emits `moduleLogic` when the function is not a component.
 * @param declared Function declaration node; its resolved name and body decide whether it matches
 *  the component predicate.
 */
const checkFunctionDeclaration = (context: Rule.RuleContext, declared: Node): void => {
  if (!isFnLike(declared)) return
  const name = fnName(declared, undefined)
  const isComponentDecl = isComponent(declared, name)
  if (isComponentDecl) return
  context.report({ messageId: 'moduleLogic', node: declared })
}

/**
 * Allow classes that render JSX and report module-level classes that only carry logic.
 * @param context Rule context that emits `moduleLogic` for classes without JSX in their body.
 * @param declared Class declaration node whose body is scanned for JSX before the report decision.
 */
const checkClassDeclaration = (context: Rule.RuleContext, declared: Node): void => {
  const rendersView = containsJsx(declared.body)
  if (rendersView) return
  context.report({ messageId: 'moduleLogic', node: declared })
}

/**
 * Allow component variable declarators and report every other module-level binding.
 * @param context Rule context that emits `moduleLogic` for each declarator that fails the component
 *  check.
 * @param declared Variable declaration node; its declarator list is walked one candidate at a time.
 */
const checkVariableDeclaration = (context: Rule.RuleContext, declared: Node): void => {
  const candidates = asArray(declared.declarations)
  for (const candidate of candidates) {
    if (!isNode(candidate)) continue
    if (isComponentDeclarator(candidate)) continue
    context.report({ messageId: 'moduleLogic', node: candidate })
  }
}

export {
  checkClassDeclaration,
  checkFunctionDeclaration,
  checkTypeDeclaration,
  checkVariableDeclaration,
}
