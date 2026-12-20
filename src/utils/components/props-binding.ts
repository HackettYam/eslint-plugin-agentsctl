/**
 * Collect component bindings from `.tsx` module statements, pairing each function with its
 *  declared name.
 * @file props-binding.ts
 */

import { asArray } from '../predicates.js'

import type { Node } from './node-types.js'
import { isNode } from './node.js'
import {
  fnName,
  isComponent,
  isFnLike,
  unwrapExport,
} from './one-per-file.js'
import type { ComponentBinding } from './props-binding-types.js'

/**
 * Decide whether a module binding holds a component rather than a hook or helper.
 * @param binding Function and declared name pair; the function shape is checked first, then the
 *  shared component predicate.
 * @returns True when the binding matches the component predicate, false for hooks and non-function
 *  values.
 */
const isComponentBinding = (binding: ComponentBinding): boolean => {
  if (!isFnLike(binding.fn)) return false

  return isComponent(binding.fn, binding.name)
}

/**
 * Build component bindings from every declarator of a variable declaration.
 * @param declared Variable declaration node; each declarator with a function-like initializer
 *  becomes one binding candidate.
 * @returns List of function and name pairs, including non-component functions that later fail the
 *  predicate.
 */
const declaredComponents = (declared: Node): ComponentBinding[] => {
  const candidates = asArray(declared.declarations)
  const bindings: ComponentBinding[] = []
  for (const candidate of candidates) {
    if (!isNode(candidate)) continue
    const { init } = candidate
    if (!isFnLike(init)) continue
    bindings.push({ fn: init, name: fnName(init, candidate) })
  }

  return bindings
}

/**
 * Extract component bindings from one module statement after unwrapping its export.
 * @param statement Module statement; function declarations yield one binding and variable
 *  declarations delegate to their declarators.
 * @returns Binding candidates declared by the statement, empty for imports, re-exports and
 *  unsupported declarations.
 */
const componentBindings = (statement: Node): ComponentBinding[] => {
  const declared = unwrapExport(statement)
  if (!isNode(declared)) return []
  const isFnModuleDecl = isFnLike(declared)
  if (isFnModuleDecl) {
    return [{ fn: declared, name: fnName(declared, undefined) }]
  }
  const isVarDecl = declared.type === 'VariableDeclaration'
  if (isVarDecl) return declaredComponents(declared)

  return []
}

export { componentBindings, isComponentBinding }
