/**
 * Extract the component nodes declared by a module statement: direct functions, variable
 *  initializers and JSX classes.
 * @file one-per-file-statement.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'

import { containsJsx } from './jsx.js'
import {
  asReportNode,
  isNode,
  type Node,
} from './node.js'
import { isComponent } from './one-per-file-component.js'
import { fnName } from './one-per-file-name.js'
import { isFnLike } from './one-per-file-types.js'
import { unwrapExport } from './one-per-file-unwrap.js'
import { variableComponents } from './one-per-file-variable.js'

const isVariableDeclaration = (value: unknown): boolean => typeOf(value) === 'VariableDeclaration'

const isClassDeclaration = (value: unknown): boolean => typeOf(value) === 'ClassDeclaration'

/**
 * Return the class declaration as a component when its body contains JSX.
 * @param declared Class declaration node; its body is scanned for JSX before the node is accepted.
 * @returns Single-element array with the class node, or an empty array when the body renders no
 *  JSX.
 */
const classComponents = (declared: Node): Rule.Node[] => {
  const { body } = declared
  if (!containsJsx(body)) return []

  return [asReportNode(declared)]
}

/**
 * Collect component nodes from every declarator inside a variable declaration.
 * @param declared Variable declaration node; each declarator is passed to the variable component
 *  resolver.
 * @returns Flattened list of component nodes found in the declarator initializers, empty when none
 *  qualify.
 */
const declarationComponents = (declared: Node): Rule.Node[] => {
  const { declarations } = declared
  if (!Array.isArray(declarations)) return []

  return declarations.flatMap((node) => (isNode(node) ? variableComponents(node) : []))
}

/**
 * Collect component nodes declared by one module statement, unwrapping any export first.
 * @param statement Module statement; exported declarations are unwrapped, then functions, variables
 *  and classes are routed separately.
 * @returns Component nodes declared by the statement, empty for imports, re-exports and
 *  non-component declarations.
 */
export const statementComponents = (statement: Node): Rule.Node[] => {
  const declared = unwrapExport(statement)
  if (!isNode(declared)) return []
  if (isFnLike(declared)) {
    const fn = declared
    const extra = isComponent(fn, fnName(fn, undefined))
    if (!extra) return []

    return [asReportNode(declared)]
  }
  if (isVariableDeclaration(declared)) {
    return declarationComponents(declared)
  }
  if (isClassDeclaration(declared)) {
    return classComponents(declared)
  }

  return []
}
