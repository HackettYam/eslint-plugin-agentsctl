/**
 * Census of declarations in a hook body (without crossing nested functions): local variables
 *  and functions that the return statement can resolve to their initializer.
 * @file declarations.ts
 */

import { isNode, type Node } from '../components/node.js'
import { isString } from '../predicates.js'

import { FALLBACK_LABELS, FUNCTION_TYPES } from './expression-constants.js'
import { pushChildren } from './walk.js'

/**
 * Reads the name of a declared identifier, or null when it has none.
 * @param value AST value checked for an `Identifier` node with a string
 *  name.
 * @returns Declared identifier name, or null for any other node shape.
 */
const identifierName = (value: unknown): string | null => {
  if (!isNode(value)) return null
  const isIdentifier = value.type === 'Identifier'
  if (!isIdentifier) return null
  const { name } = value

  return isString(name) ? name : null
}

/**
 * Walks the hook scope: visits the body and inner blocks but stops at
 *  nested callbacks, whose mechanics are not the hook return.
 * @param root Root node of the scope traversal.
 * @param visit Callback invoked for every visited scope node.
 */
export const walkScope = (root: unknown, visit: (node: Node) => void): void => {
  if (!isNode(root)) return
  const stack: Node[] = [root]
  while (stack.length > 0) {
    const node = stack.pop()
    if (!node) continue
    const isBoundary = (
      FUNCTION_TYPES.has(node.type) || node.type === 'FunctionDeclaration'
    )
    visit(node)
    if (isBoundary) continue
    pushChildren(node, stack)
  }
}

/**
 * Indexes the local variables and functions of the hook by name, so
 *  the return statement can resolve identifiers against this map.
 * @param body Hook body scanned for variable and function declarations.
 * @returns Map from declared name to its declarator or function node.
 */
export const collectDeclarations = (body: unknown): Map<string, Node> => {
  const declarations = new Map<string, Node>()
  walkScope(body, (node) => {
    const isDeclarator = node.type === 'VariableDeclarator'
    const isFunction = node.type === 'FunctionDeclaration'
    const isDeclaration = isDeclarator || isFunction
    if (!isDeclaration) return
    const name = identifierName(node.id)
    const isName = isString(name)
    if (!isName) return
    declarations.set(name, node)
  })

  return declarations
}

/**
 * Reads the readable name of a reported declaration (variable or
 *  function).
 * @param value Declaration node whose identifier supplies the report
 *  label.
 * @returns Declared name, or the generic fallback label when missing.
 */
export const declarationLabel = (value: Node): string => {
  const name = identifierName(value.id)

  return name ?? FALLBACK_LABELS.value
}
