/**
 * Parameter-shape resolvers of the `agentsctl/jsdoc-names` check, ported from the
 *  `eslint-plugin-jsdoc` utils: the type-annotation destructured root, the top-level object
 *  and array patterns and the rest parameters. The nested property resolution arrives
 *  through the `resolveNested` parameter, so the family stays cycle-free.
 * @file jsdoc-names-params-shapes.ts
 */

import { isEquals } from '../predicates.js'

import type { NestedResolver, LooseParamNode } from './jsdoc-names-param-node-types.js'
import type { FlattenRootInfo, ParamNameInfo } from './jsdoc-names-param-types.js'
import { flattenRoots } from './jsdoc-names-params-flatten.js'
import { getPropertiesFromPropertySignature } from './jsdoc-names-params-signature.js'

/**
 * Resolves the parameter-name info of a parameter carrying a type annotation: a type
 *  literal becomes a destructured-root pair whose names come from the literal members (the
 *  vendor annotation branch).
 * @param param Parameter node of the function signature.
 * @returns The flattened-root pair of the annotation, or `undefined` when the annotation
 *  type is not a type literal.
 */
export const resolveAnnotatedParamInfo = (
  param: LooseParamNode,
): ParamNameInfo | undefined => {
  const hasLeftTypeAnnotation = Boolean(param.left?.typeAnnotation)
  const typeAnnotation = (
    hasLeftTypeAnnotation
      ? param.left?.typeAnnotation
      : param.typeAnnotation
  )
  const innerAnnotation = typeAnnotation?.typeAnnotation
  const isTypeLiteral = isEquals(innerAnnotation?.type, 'TSTypeLiteral')
  if (!isTypeLiteral) {
    return undefined
  }

  const propertyNames: ParamNameInfo[] = (innerAnnotation?.members ?? []).map((member) => {
    return getPropertiesFromPropertySignature(member)
  })

  const flattened = {
    ...flattenRoots(propertyNames),
    annotationParamName: param.name,
  }
  const hasLeftName = Boolean(param.left?.name)
  const hasOwnName = Boolean(param.name)
  const hasAnyName = hasOwnName || hasLeftName

  return (
    hasAnyName
      ? [hasLeftName ? param.left?.name : param.name, flattened]
      : [undefined, flattened]
  )
}

/**
 * Resolves the parameter-name info of an object pattern (top-level or through an assignment
 *  pattern): every property resolves recursively (the vendor object-pattern branch).
 * @param param Parameter node of the function signature.
 * @param resolveNested Nested resolver of the extraction.
 * @returns The flattened-root pair of the pattern with its nested property names.
 */
export const resolveObjectPatternInfo = (
  param: LooseParamNode,
  resolveNested: NestedResolver,
): [undefined, FlattenRootInfo] => {
  const properties = param.properties ?? param.left?.properties ?? []
  const roots = properties.map((prop) => {
    return resolveNested(prop, true)
  })

  return [undefined, flattenRoots(roots)]
}

/**
 * Resolves the parameter-name info of an array pattern (top-level or through an assignment
 *  pattern): the element names are the quoted indices (the vendor array-pattern branch).
 * @param param Parameter node of the function signature.
 * @returns The flattened-root pair with the quoted index element names.
 */
export const resolveArrayPatternInfo = (
  param: LooseParamNode,
): [undefined, FlattenRootInfo] => {
  const elements = param.elements ?? param.left?.elements ?? []
  const roots = elements.map((prop, idx) => {
    return {
      name: `"${idx}"`,
      restElement: isEquals(prop?.type, 'RestElement'),
    }
  })

  return [undefined, flattenRoots(roots)]
}

/**
 * Resolves the parameter-name info of a rest parameter: the argument name, or the element
 *  names of a destructured rest (the vendor rest branch).
 * @param param Parameter node of the function signature.
 * @param isProperty Whether the node sits inside a destructuring property.
 * @returns The rest-parameter entry, or `undefined` when the node is not a rest element.
 */
export const resolveRestInfo = (
  param: LooseParamNode,
  isProperty: boolean,
): ParamNameInfo | undefined => {
  const isRestType = (
    isEquals(param.type, 'ExperimentalRestProperty')
    || isEquals(param.type, 'RestElement')
  )
  if (!isRestType) {
    return undefined
  }

  const restNames = param.argument?.elements?.map((element) => {
    return element?.name
  })

  return {
    isRestProperty: isProperty,
    name: param.argument?.name ?? restNames,
    restElement: true,
  }
}
