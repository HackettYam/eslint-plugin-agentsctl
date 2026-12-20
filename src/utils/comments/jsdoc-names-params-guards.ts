/**
 * Extraction guards of the `agentsctl/jsdoc-names` check: the one loose cast at the
 *  extraction boundary and the shape guards over the parameter-name info entries.
 * @file jsdoc-names-params-guards.ts
 */

import {
  isEquals,
  isRecord,
  isString,
} from '../predicates.js'

import type { NamedParamInfo } from './jsdoc-names-param-check-types.js'
import type { LooseParamNode } from './jsdoc-names-param-node-types.js'
import type { FlattenedParam, ParamNameInfo } from './jsdoc-names-param-types.js'

/**
 * Casts a rule visitor node to the loose parameter shape the extraction reads (the one
 *  loose cast at the extraction boundary; the vendor reads the same estree/TS fields).
 * @param node Function-like or signature node of the rule visitor.
 * @returns The node typed as the loose parameter shape.
 */
export const asLooseParamNode = (node: unknown): LooseParamNode => {
  return node as LooseParamNode
}

/**
 * Tells whether a parameter-name entry is a destructured-root pair (name plus flattened
 *  root info): the shape the `@param` destructured validation reads.
 * @param item Parameter-name entry of the function signature.
 * @returns True when the entry is the flattened-root pair.
 */
export const isFlattenedParam = (item: ParamNameInfo): item is FlattenedParam => {
  return Array.isArray(item) && !Array.isArray(item[1])
}

/**
 * Tells whether a parameter-name entry is a named rest/property object (the vendor shape
 *  carrying a `name` field, as opposed to the plain string entries and the flattened-root
 *  tuples).
 * @param item Parameter-name entry of the function signature.
 * @returns True when the entry is the named object shape.
 */
export const isNamedParamInfo = (item: ParamNameInfo): item is NamedParamInfo => {
  const isObjectShape = isRecord(item) && !isEquals(item, null) && !Array.isArray(item)

  return isObjectShape && 'name' in item
}

/**
 * Extracts the simple name of a parameter-name entry (the vendor `getSimpleParameterName`):
 *  the string entries name themselves and the named objects their string `name`; every
 *  other shape stays unnamed.
 * @param parameter Parameter-name entry of the function signature.
 * @returns The plain name, or `undefined` when the entry is not a simple name.
 */
export const getSimpleParameterName = (parameter: ParamNameInfo): string | undefined => {
  if (isString(parameter)) {
    return parameter
  }

  if (isNamedParamInfo(parameter) && isString(parameter.name)) {
    return parameter.name
  }

  return undefined
}
