/**
 * Shapes of the purity guard (`rules/rules-dir-purity`): recognizers for the rule module (an
 *  object with `meta` and `create`) and for the var that defines it. Helper family of the
 *  guard; the walk and the report live in `utils/declarations/rules-dir-walk.ts`.
 * @file rules-dir-shape.ts
 */

import { typeOf } from '../ast/guards.js'
import { asLooseNode, isNode } from '../components/node.js'
import { asArray } from '../predicates.js'

/**
 * Does the declarator init have the shape of a rule module (meta plus
 *  create)?
 * @param init Expression node proposed as a rule module.
 * @returns True when the object exposes both `meta` and `create`.
 */
export const isRuleModuleShape = (init: unknown): boolean => {
  const isObject = typeOf(init) === 'ObjectExpression'
  if (!isObject) return false
  const { properties } = asLooseNode(init)
  const propertyNames = asArray(properties).map((property) => {
    const isNamed = typeOf(property) === 'Property'
    const name = (
      isNamed
        ? (property as { key?: { name?: string } }).key?.name
        : undefined
    )

    return name
  })
  const hasMeta = propertyNames.includes('meta')
  const hasCreate = propertyNames.includes('create')

  return hasMeta && hasCreate
}

/**
 * Does the var define the rule module (any declarator with meta plus
 *  create)?
 * @param inner Variable declaration holding the declarators.
 * @returns True when some declarator init looks like a rule module.
 */
export const isRuleVariable = (inner: unknown): boolean => {
  const { declarations } = asLooseNode(inner)

  return asArray(declarations).some((declarator) => (
    isNode(declarator) && isRuleModuleShape(declarator.init)
  ))
}
