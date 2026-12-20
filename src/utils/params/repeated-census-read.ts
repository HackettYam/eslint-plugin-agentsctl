/**
 * Translates each walked node into property reads or destructuring invalidations for the
 *  census.
 * @file repeated-census-read.ts
 */

import type { Scope } from 'eslint'

import { isNode, type Node } from '../components/node.js'
import { isNull } from '../predicates.js'

import { classifyMember, memberShapeOf } from './repeated-census-member.js'
import {
  markUnsafeKey,
  markUnsafeVariable,
  recordAccess,
} from './repeated-census-state.js'
import type {
  AccessRecord,
  CensusState,
  WalkContext,
} from './repeated-census-types.js'
import type { VariableResolver } from './repeated-types.js'

/**
 * Resolves an identifier node to its scope variable, or null when it does not resolve.
 * @param resolver Function that maps an identifier node to its scope variable.
 * @param value Candidate value checked for an `Identifier` node before resolving.
 * @returns Resolved scope variable, or null when the node is not an identifier.
 */
const variableOf = (
  resolver: VariableResolver,
  value: unknown,
): Scope.Variable | null => {
  const isIdentifier = isNode(value) && value.type === 'Identifier'
  if (!isIdentifier) return null

  return resolver(value)
}

/**
 * Applies a classified access, summing reads and invalidating written properties.
 * @param state Census state that stores groups and unsafe keys.
 * @param variable Param variable that the access belongs to.
 * @param record Access record with its kind, member and property name.
 */
const applyAccess = (
  state: CensusState,
  variable: Scope.Variable,
  record: AccessRecord,
): void => {
  const isWrite = record.kind === 'write'
  if (isWrite) {
    markUnsafeKey(
      state,
      variable,
      record.propertyName,
    )

    return
  }
  const isRead = record.kind === 'read'
  if (!isRead) return
  recordAccess(
    state,
    variable,
    record,
  )
}

/**
 * Reads the target of an assignment, update or loop statement.
 * @param node Statement node inspected for its assignment target.
 * @returns Target expression of the statement, or null for other node types.
 */
const assignmentTargetOf = (node: Node): unknown => {
  const isAssignment = node.type === 'AssignmentExpression'
  if (isAssignment) return node.left
  const isUpdate = node.type === 'UpdateExpression'
  if (isUpdate) return node.argument
  const isLoop = node.type === 'ForInStatement' || node.type === 'ForOfStatement'
  if (isLoop) return node.left

  return null
}

/**
 * Registers a member expression of the body when it reads a property of a param variable.
 * @param state Census state that receives the recorded access.
 * @param resolver Function that resolves an identifier node to its scope variable.
 * @param context Walk context with the current node and its parent.
 */
export const readMemberOf = (
  state: CensusState,
  resolver: VariableResolver,
  context: WalkContext,
): void => {
  const { parent, value } = context
  if (!isNode(value)) return
  const shape = memberShapeOf(value)
  const isMissingShape = isNull(shape)
  if (isMissingShape) return
  const variable = variableOf(resolver, shape.object)
  const isParam = !isNull(variable) && state.paramVariables.has(variable)
  if (!isParam) return
  const kind = classifyMember(parent, value)
  const record = {
    kind,
    member: value,
    propertyName: shape.propertyName,
  }
  applyAccess(
    state,
    variable,
    record,
  )
}

/**
 * Marks a param binding as reassigned when a statement writes to it.
 * @param state Census state that records unsafe variables.
 * @param resolver Function that resolves an identifier node to its scope variable.
 * @param context Walk context with the statement node being read.
 */
export const readWriteOf = (
  state: CensusState,
  resolver: VariableResolver,
  context: WalkContext,
): void => {
  const { value } = context
  if (!isNode(value)) return
  const target = assignmentTargetOf(value)
  const isMissingTarget = isNull(target)
  if (isMissingTarget) return
  const variable = variableOf(resolver, target)
  const isParam = !isNull(variable) && state.paramVariables.has(variable)
  if (!isParam) return
  markUnsafeVariable(state, variable)
}
