/**
 * Resolve the declared name and component status of a candidate function for the
 *  `no-component-logic` guard.
 * @file guard-name.ts
 */

import {
  asArray,
  isDefined,
  isString,
} from '../predicates.js'

import { isRenderReturn } from './detect.js'
import type { FunctionLike, NamedPart } from './guard-types.js'
import { containsJsx } from './jsx.js'
import { isNode } from './node.js'

/**
 * Test whether a value follows the PascalCase naming convention used for React components.
 * @param name Candidate binding name of any type; only strings starting with an uppercase letter
 *  and continuing with alphanumerics pass.
 * @returns True for a PascalCase component name, false for lowercase, snake_case or non-string
 *  values.
 */
const isPascalName = (name: unknown): boolean => isString(name) && (/^[A-Z][A-Za-z0-9]*$/).test(name)

/**
 * Check whether a function body returns JSX either as an expression body or through a `return`
 *  statement.
 * @param body Function body node; expression bodies are tested directly while block bodies are
 *  scanned for return statements.
 * @returns True when some return path yields render output, false for blocks without JSX returns.
 */
const returnsJsx = (body: unknown): boolean => {
  if (!isNode(body)) return false
  const isExpressionBody = body.type !== 'BlockStatement'
  if (isExpressionBody) return isRenderReturn(body)

  return asArray(body.body).some((statement) => (
    isNode(statement) && statement.type === 'ReturnStatement'
    && isRenderReturn(statement.argument)
  ))
}

/**
 * Resolve the name of a function component from its own id, enclosing declarator or object key.
 * @param node Function-like node; its own `id` wins, otherwise the parent declarator `id` or
 *  property `key` supplies the name.
 * @returns Raw name value when one is available, or `undefined` when the function is not bound to a
 *  named declaration.
 */
const componentNameOf = (node: FunctionLike): unknown => {
  const { id: ownId } = node
  const hasOwnName = isDefined(ownId)
  if (hasOwnName) return ownId.name
  const { parent } = node
  if (!isNode(parent)) return undefined
  const isBindingParent = parent.type === 'VariableDeclarator' || parent.type === 'Property'
  if (!isBindingParent) return undefined

  return (
    (parent.id as NamedPart)?.name
    ?? (parent.key as NamedPart)?.name
  )
}

/**
 * Decide whether a function is a React component by name or by JSX-returning body.
 * @param node Function-like candidate; a PascalCase binding qualifies even for `null` returns, and
 *  anonymous functions qualify through JSX returns.
 * @returns True when the function matches the component predicate, false for helpers and hooks.
 */
const functionIsComponent = (node: FunctionLike): boolean => (
  isPascalName(componentNameOf(node))
  || (containsJsx(node.body) && returnsJsx(node.body))
)

export { functionIsComponent }
