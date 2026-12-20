/**
 * Identity of a React hook: the `use*` prefix on a declaration or on the binding of an arrow
 *  or anonymous function (`const useX = (...) => ...`). Shared by the hook rules for
 *  memoization and effect cleanup.
 * @file names.ts
 */

import { isNode, type Node } from '../components/node.js'
import { isNull, isString } from '../predicates.js'

import { HOOK_NAME } from './names-constants.js'

/**
 * Reads the `id` name of a function declaration or named expression.
 * @param node Function node whose identifier is inspected.
 * @returns Declared function name, or null when anonymous.
 */
const nameOfDeclaration = (node: Node): string | null => {
  const { id } = node
  if (!isNode(id)) return null
  const { name } = id

  return isString(name) ? name : null
}

/**
 * Reads the name from the parent `VariableDeclarator` binding such as
 *  `const useX = () => ...`.
 * @param node Function node whose parent declarator supplies the name.
 * @returns Variable name bound to the function, or null.
 */
const declaredNameFromParent = (node: Node): string | null => {
  const { parent } = node
  if (!isNode(parent)) return null
  const isDeclarator = parent.type === 'VariableDeclarator'
  if (!isDeclarator) return null
  const { id } = parent
  if (!isNode(id)) return null
  const isIdentifier = id.type === 'Identifier'
  if (!isIdentifier) return null
  const { name } = id

  return isString(name) ? name : null
}

/**
 * Reads the hook function name from its declaration or variable
 *  binding.
 * @param node Function node inspected for a declaration or binding
 *  name.
 * @returns Hook name candidate, or null when the function is anonymous.
 */
export const hookNameOf = (node: Node): string | null => (
  nameOfDeclaration(node) ?? declaredNameFromParent(node)
)

/**
 * Checks whether the function is a custom hook whose name starts with
 *  `use`.
 * @param value Node tested as a function with a hook-shaped name.
 * @returns True when the function follows the `use*` naming contract.
 */
export const isHookFunction = (value: unknown): value is Node => {
  if (!isNode(value)) return false
  const isFunction = (
    value.type === 'FunctionDeclaration'
    || value.type === 'FunctionExpression'
    || value.type === 'ArrowFunctionExpression'
  )
  if (!isFunction) return false
  const name = hookNameOf(value)
  const hasName = !isNull(name)
  if (!hasName) return false

  return HOOK_NAME.test(name)
}
