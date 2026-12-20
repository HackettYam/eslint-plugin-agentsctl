/**
 * Function-parameter extraction for the `agentsctl/jsdoc-names` check, ported verbatim from
 *  the `eslint-plugin-jsdoc` utils: every parameter of the attached function node becomes a
 *  plain name, a rest marker, a destructured-root pair or a nested property path. The
 *  dispatch order follows the vendor `getParamName` (annotation, plain names, object
 *  pattern, property, array pattern, rest, TS parameter property, throw).
 * @file jsdoc-names-params-extract.ts
 */

import {
  isEquals,
  isString,
  isUndefined,
} from '../predicates.js'

import type { LooseParamNode, NestedResolver } from './jsdoc-names-param-node-types.js'
import type { ParamNameInfo } from './jsdoc-names-param-types.js'
import { resolvePropertyParamName } from './jsdoc-names-params-props.js'
import {
  resolveAnnotatedParamInfo,
  resolveArrayPatternInfo,
  resolveObjectPatternInfo,
  resolveRestInfo,
} from './jsdoc-names-params-shapes.js'

/**
 * Resolves the plain parameter name of a signature node: the node's own name first, then
 *  the assignment-pattern left name (the vendor `'name' in param` checks).
 * @param param Parameter node of the function signature.
 * @returns The plain name, or `undefined` when the node carries none.
 */
const resolvePlainParameterName = (param: LooseParamNode): string | undefined => {
  if (isString(param.name)) {
    return param.name
  }

  const hasLeftName = isString(param.left?.name)

  return hasLeftName ? param.left?.name : undefined
}

/**
 * Resolves the destructured-pattern info of a signature node: the object pattern, the
 *  destructuring property and the TS parameter property (the vendor branch ladder after
 *  the plain names, with the rest element resolved before the typed ladder).
 * @param param Parameter node of the function signature.
 * @param isProperty Whether the node sits inside a destructuring property.
 * @param resolveNested Recursive resolver the nested patterns call for their children.
 * @returns The parameter-name info of the matched pattern branch.
 */
const resolveTypedPatternParameterName = (
  param: LooseParamNode,
  isProperty: boolean,
  resolveNested: NestedResolver,
): ParamNameInfo => {
  if (isEquals(param.type, 'ObjectPattern')
    || isEquals(param.left?.type, 'ObjectPattern')) {
    return resolveObjectPatternInfo(param, resolveNested)
  }

  if (isEquals(param.type, 'Property')) {
    return resolvePropertyParamName(
      param,
      isProperty,
      resolveNested,
    )
  }

  if (isEquals(param.type, 'ArrayPattern')
    || isEquals(param.left?.type, 'ArrayPattern')) {
    return resolveArrayPatternInfo(param)
  }

  if (isEquals(param.type, 'TSParameterProperty')) {
    return resolveNested(param.parameter as LooseParamNode, true)
  }

  throw new Error(`Unsupported function signature format: \`${param.type}\`.`)
}

/**
 * Resolves the destructured-pattern info of a signature node: the rest element first and
 *  the typed pattern ladder next (the vendor branch ladder after the plain names).
 * @param param Parameter node of the function signature.
 * @param isProperty Whether the node sits inside a destructuring property.
 * @param resolveNested Recursive resolver the nested patterns call for their children.
 * @returns The parameter-name info of the matched pattern branch.
 */
const resolvePatternParameterName = (
  param: LooseParamNode,
  isProperty: boolean,
  resolveNested: NestedResolver,
): ParamNameInfo => {
  const restInfo = resolveRestInfo(param, isProperty)
  if (!isUndefined(restInfo)) {
    return restInfo
  }

  return resolveTypedPatternParameterName(
    param,
    isProperty,
    resolveNested,
  )
}

/**
 * Extracts the parameter-name info of one AST parameter node (the vendor `getParamName` at
 *  the house defaults: no interfaced-parameter ignoring and no default-object counting).
 * @param param Parameter node of the function signature.
 * @param isProperty Whether the node sits inside a destructuring property.
 * @returns The parameter-name info the check compares against the `@param` tags.
 */
const getParamName = (param: LooseParamNode, isProperty: boolean): ParamNameInfo => {
  const annotatedInfo = resolveAnnotatedParamInfo(param)
  const hasAnnotatedInfo = !isUndefined(annotatedInfo)
  if (hasAnnotatedInfo) {
    return annotatedInfo
  }

  const plainName = resolvePlainParameterName(param)
  const hasPlainName = !isUndefined(plainName)
  if (hasPlainName) {
    return plainName
  }

  return resolvePatternParameterName(
    param,
    isProperty,
    getParamName,
  )
}

/**
 * Extracts the parameter-name info of every parameter of the function node (the vendor
 *  `getFunctionParameterNames` at the house defaults: the type-annotation function
 *  parameters first, then the node's own parameters, then a method definition's
 *  parameters).
 * @param functionNode Function-like node of the check context, or `null`.
 * @returns One parameter-name entry per parameter, in signature order.
 */
export const getFunctionParameterNames = (
  functionNode: LooseParamNode | null,
): ParamNameInfo[] => {
  if (!functionNode) {
    return []
  }

  const annotationParams = functionNode.typeAnnotation?.typeAnnotation?.params
  const methodParams = functionNode.value?.params
  const params = annotationParams ?? functionNode.params ?? methodParams ?? []

  return params.map((param) => {
    return getParamName(param, false)
  })
}
