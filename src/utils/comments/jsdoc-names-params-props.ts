/**
 * Destructuring-property resolvers of the `agentsctl/jsdoc-names` check, ported from the
 *  `eslint-plugin-jsdoc` utils: the `Property` branch of the parameter extraction (array
 *  element values, nested object patterns, assignment-pattern defaults and the key switch).
 *  The computed-key gap propagates `undefined` exactly as the vendor branch does, and the
 *  default-object counting branch is dead at the house defaults (`checkDefaultObjects`
 *  frozen off).
 * @file jsdoc-names-params-props.ts
 */

import { isEquals } from '../predicates.js'

import type { LooseParamNode, NestedResolver } from './jsdoc-names-param-node-types.js'
import type { ParamNameInfo } from './jsdoc-names-param-types.js'

/**
 * Resolves the parameter-name info of a property whose value is an array pattern: the
 *  element names are the indices (the vendor `ArrayPattern` value and default cases).
 * @param param Property node carrying the array pattern.
 * @returns The pair of the key name with the element index names, in pattern order.
 */
const resolveArrayValueInfo = (param: LooseParamNode): ParamNameInfo => {
  const elements = param.value?.elements ?? []

  return [
    param.key?.name,
    elements.map((prop, idx) => {
      return {
        name: idx,
        restElement: isEquals(prop?.type, 'RestElement'),
      }
    }),
  ]
}

/**
 * Resolves the parameter-name info of a property whose value is an object pattern: every
 *  property resolves recursively (the vendor `ObjectPattern` value and default cases).
 * @param param Property node carrying the object pattern.
 * @param isProperty Whether the node sits inside a destructuring property.
 * @param resolveNested Nested resolver of the extraction.
 * @returns The pair of the key name with the nested property entries.
 */
const resolveObjectValueInfo = (
  param: LooseParamNode,
  isProperty: boolean,
  resolveNested: NestedResolver,
): ParamNameInfo => {
  const properties = param.value?.properties ?? []

  return [
    param.key?.name,
    properties.map((prop) => {
      return resolveNested(prop, isProperty)
    }),
  ]
}

/**
 * Resolves the parameter-name info of a property by its key kind (the vendor key switch:
 *  identifiers by name, string/number literals by raw or value, computed keys undefined).
 * @param param Property node whose key is classified.
 * @returns The key-derived name info, or `undefined` for computed keys.
 */
const resolveKeyBasedNameInfo = (param: LooseParamNode): ParamNameInfo | undefined => {
  const { key } = param
  if (isEquals(key?.type, 'Identifier')) {
    return key?.name ?? ''
  }

  if (isEquals(key?.type, 'Literal')) {
    return String(key?.raw ?? key?.literalValue ?? '')
  }

  return undefined
}

/**
 * Resolves the parameter-name info of a destructuring property node (the vendor `Property`
 *  branch of the extraction; the key switch closes every unmatched value shape).
 * @param param Property node of the destructuring pattern.
 * @param isProperty Whether the node sits inside a destructuring property.
 * @param resolveNested Nested resolver of the extraction.
 * @returns The parameter-name info of the property.
 */
export const resolvePropertyParamName = (
  param: LooseParamNode,
  isProperty: boolean,
  resolveNested: NestedResolver,
): ParamNameInfo => {
  const isAssignmentValue = isEquals(param.value?.type, 'AssignmentPattern')
  const patternNode = isAssignmentValue ? param.value?.left : param.value
  const effectiveParam = (
    isAssignmentValue
      ? {
        ...param,
        value: patternNode,
      }
      : param
  )
  const isPatternArray = isEquals(patternNode?.type, 'ArrayPattern')
  if (isPatternArray) {
    return resolveArrayValueInfo(effectiveParam)
  }

  const isPatternObject = isEquals(patternNode?.type, 'ObjectPattern')
  if (isPatternObject) {
    return resolveObjectValueInfo(
      effectiveParam,
      isProperty,
      resolveNested,
    )
  }

  return resolveKeyBasedNameInfo(param)
}
