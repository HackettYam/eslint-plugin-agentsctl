/**
 * Provides the base family of the coverage contract: declarative reading of named properties
 *  from an `ObjectExpression` plus literal checks. Support for `coverage-metrics.ts` and
 *  `coverage-contract.ts`.
 * @file coverage-object.ts
 */

import type { Rule } from 'eslint'

import type {
  PropPair,
  PropertyShape,
} from './coverage-object-types.js'

/**
 * Views the property as the reader shape: the estree `Property` and the shape carry the same
 *  runtime fields (key and value), the shape is the named contract for the reader.
 * @param property Property node read by the named-props scan.
 * @returns The same node typed as the reader shape.
 */
const asPropertyShape = (property: unknown): PropertyShape => property as PropertyShape

/**
 * Extracts the named, non-computed properties of an object expression.
 * @param object Node expected to be an `ObjectExpression` with keyed properties.
 * @returns Name and value pairs for every identifier-keyed property.
 */
export const namedProps = (object: Rule.Node): PropPair[] => {
  const isObject = object.type === 'ObjectExpression'
  if (!isObject) return []

  return object.properties.flatMap((property) => {
    const isKeyed = (
      property.type === 'Property'
      && !property.computed
      && property.key.type === 'Identifier'
    )
    if (!isKeyed) return []
    const shape = asPropertyShape(property)

    return [{ name: shape.key.name, value: shape.value }]
  })
}
