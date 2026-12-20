/**
 * Loose-declaration predicates of `no-loose-declarations`: inits holding a function or class
 *  value are exempt (family helpers and factory calls, since instances built by a helper are
 *  not literal constants), plus the checks for a const declarator with a NON-function value (a
 *  loose constant) and for a loose type declaration statement. Consumer: `loose-report`, while
 *  the rule-facing surface lives on the original path `utils/declarations/loose.ts`.
 * @file loose-predicates.ts
 */

import { isNullish } from '../predicates.js'

import { FUNCTION_INITS, TYPE_NODES } from './loose-constants.js'
import type { VarDeclarator } from './loose-shape.js'

/**
 * Is a const declarator with a NON-function value a loose constant?
 * @param declarator Variable declarator whose init decides looseness.
 * @returns True when the declarator holds a loose constant.
 */
const isLooseConstant = (declarator: VarDeclarator): boolean => {
  const isIdentifier = declarator.id.type === 'Identifier'
  const { init } = declarator
  const noInit = isNullish(init)
  const isFunctionValue = !noInit && FUNCTION_INITS.has(init.type)

  return isIdentifier && (noInit || !isFunctionValue)
}

/**
 * Is the statement type a loose type declaration?
 * @param type Statement type tag checked against the type nodes.
 * @returns True when the type declares a loose type.
 */
const isLooseType = (type: string): boolean => TYPE_NODES.has(type)

export { isLooseConstant, isLooseType }
