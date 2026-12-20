/**
 * Detects destructuring patterns in declared function params, including patterns nested inside
 *  a default assignment.
 * @file destructured.ts
 */

import type { Rule } from 'eslint'

import {
  asLooseNode,
  isNode,
  type Node,
} from '../components/node.js'
import { asArray, isNull } from '../predicates.js'

import type { DestructuredParam } from './destructured-types.js'

/**
 * Checks whether a node is an object or array destructuring pattern.
 * @param value Candidate node whose type is compared with the pattern kinds.
 * @returns True for `ObjectPattern` and `ArrayPattern` nodes.
 */
const isPattern = (value: unknown): value is Node => {
  if (!isNode(value)) return false
  const isObjectPattern = value.type === 'ObjectPattern'
  const isArrayPattern = value.type === 'ArrayPattern'

  return isObjectPattern || isArrayPattern
}

/**
 * Reads the destructuring pattern of a param, unwrapping a default assignment.
 * @param param Signature parameter inspected directly or through its `AssignmentPattern`.
 * @returns Inner pattern node, or null when the param is not destructurable.
 */
const patternOf = (param: unknown): Node | null => {
  if (isPattern(param)) return param
  if (!isNode(param)) return null
  const isAssignment = param.type === 'AssignmentPattern'
  if (!isAssignment) return null

  return isPattern(param.left) ? param.left : null
}

/**
 * Collects the destructured params of a function in signature order.
 * @param fn Function node whose `params` array is scanned.
 * @returns Destructured params with their original node and inner pattern.
 */
export const destructuredParamsOf = (fn: Rule.Node): DestructuredParam[] => {
  const { params } = asLooseNode(fn)
  const found: DestructuredParam[] = []
  for (const param of asArray(params)) {
    const pattern = patternOf(param)
    const isMissingPattern = isNull(pattern)
    if (isMissingPattern) continue
    const isParamNode = isNode(param)
    if (!isParamNode) continue
    found.push({ param, pattern })
  }

  return found
}

export type { DestructuredParam }
