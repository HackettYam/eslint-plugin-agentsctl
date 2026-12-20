/**
 * Decide whether a function counts as a component by scanning its own scope for JSX or hook
 *  calls.
 * @file one-per-file-component.ts
 */

import { typeOf } from '../ast/guards.js'

import { isHookCallee } from './hooks.js'
import { containsJsx } from './jsx.js'
import { isNode } from './node.js'
import { isFnLike, type FnLikeNode } from './one-per-file-types.js'

const isArrowExpressionBody = (fn: FnLikeNode): boolean => (
  typeOf(fn) === 'ArrowFunctionExpression' && typeOf(fn.body) !== 'BlockStatement'
)

const isReturnStatement = (value: unknown): boolean => typeOf(value) === 'ReturnStatement'

/**
 * Search a subtree for any hook callee reachable without leaving the function's own scope.
 * @param node Value from the function body walk; hook callees match immediately and object fields
 *  are visited except `parent`.
 * @returns True when at least one hook callee appears, false for pure helper subtrees.
 */
const callsHook = (node: unknown): boolean => {
  if (Array.isArray(node)) return node.some(callsHook)
  if (!isNode(node)) return false
  if (isHookCallee(node)) return true

  return Object.entries(node).some(([key, child]) => key !== 'parent' && callsHook(child))
}

/**
 * Check whether a function returns JSX from its own scope without entering nested callbacks.
 * @param fn Function-like node; expression bodies are scanned directly, while block bodies walk
 *  returns and stop at nested functions.
 * @returns True when a return in the function's own scope contains JSX, false for callbacks that
 *  only render elsewhere.
 */
const rendersJsx = (fn: FnLikeNode): boolean => {
  if (isArrowExpressionBody(fn)) {
    return containsJsx(fn.body)
  }
  const isBoundary = (node: unknown): boolean => (node !== fn.body && isFnLike(node))
  const walk = (node: unknown): boolean => {
    if (Array.isArray(node)) return node.some(walk)
    if (!isNode(node)) return false
    if (isBoundary(node)) return false
    if (isReturnStatement(node)) {
      return containsJsx(node.argument)
    }

    return Object.entries(node).some(([key, child]) => key !== 'parent' && walk(child))
  }

  return walk(fn.body)
}

/**
 * Classify a function as a component unless its `use*` name marks it as a hook.
 * @param fn Function-like candidate whose body is scanned for JSX returns or hook calls.
 * @param name Resolved binding name; names starting with `use` followed by an uppercase character
 *  are rejected as hooks.
 * @returns True when the function renders JSX or calls hooks, false for hooks and plain helpers.
 */
const isComponent = (fn: FnLikeNode, name: string): boolean => {
  if ((/^use[A-Z0-9_]/).test(name)) return false

  return rendersJsx(fn) || callsHook(fn.body)
}

export { isComponent }
