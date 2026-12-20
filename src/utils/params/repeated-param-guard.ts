/**
 * Filters destructurable parameters shared by `prefer-param-destructuring`: the fix moves the
 *  destructuring to the top of the body, so only parameters guaranteed to be objects at entry
 *  are accepted. `unknown`/`any`, null/undefined and unions containing them are excluded:
 *  destructuring before the narrowing (`error instanceof X`) would break both the type and the
 *  runtime.
 * @file repeated-param-guard.ts
 */

import type { Node } from '../components/node.js'
import { isRecord } from '../predicates.js'

import { UNSAFE_KEYWORDS } from './repeated-constants.js'

/**
 * Checks whether a type node, or any member of its union or intersection, is
 *  unsafe.
 * @param node Type node inspected for unsafe keywords inside union or
 *  intersection members.
 * @returns `true` when the type or any composite member cannot guarantee an
 *  object.
 */
const isUnsafeType = (node: Node): boolean => {
  const isKeywordUnsafe = UNSAFE_KEYWORDS.has(node.type)
  if (isKeywordUnsafe) return true
  const isComposite = node.type === 'TSUnionType' || node.type === 'TSIntersectionType'
  const { types } = node
  const isTypesArray = Array.isArray(types)

  return isComposite && isTypesArray && types.some(isUnsafeType)
}

/**
 * Checks whether a parameter may arrive as null, undefined, `unknown` or `any`.
 * @param param Parameter node whose optional flag and annotation are inspected.
 * @returns `true` when the parameter is optional or annotated with an unsafe
 *  type.
 */
const isUnsafeParam = (param: Node): boolean => {
  const isOptional = param.optional === true
  if (isOptional) return true
  const { typeAnnotation } = param
  const isAnnotated = isRecord(typeAnnotation)
  if (!isAnnotated) return false
  const { typeAnnotation: inner } = typeAnnotation as { typeAnnotation: Node }

  return isUnsafeType(inner)
}

/**
 * Decides whether an identifier parameter can move its destructuring to the body
 *  start.
 * @param param Parameter node tested for identifier shape and safe annotation.
 * @returns `true` only for `Identifier` parameters without an unsafe annotation.
 */
export const isSafeParam = (param: Node): boolean => {
  const isIdentifier = param.type === 'Identifier'

  return isIdentifier && !isUnsafeParam(param)
}
