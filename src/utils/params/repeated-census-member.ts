/**
 * Classifies member expressions into plain reads, writes and calls so only flat reads feed the
 *  census.
 * @file repeated-census-member.ts
 */

import { isNode, type Node } from '../components/node.js'
import { isNull, isString } from '../predicates.js'

import type { MemberKind, MemberShape } from './repeated-census-types.js'

/**
 * Reads the `object.property` shape of a member expression, rejecting computed and optional access.
 * @param member Member expression node inspected for object, property and flags.
 * @returns Object node with the property name, or null for other member shapes.
 */
const memberShapeOf = (member: Node): MemberShape | null => {
  const {
    computed,
    object,
    optional,
    property,
  } = member
  const isBaseIdentifier = isNode(object) && object.type === 'Identifier'
  const isPropertyIdentifier = isNode(property) && property.type === 'Identifier'
  const isComputed = computed === true
  const isOptional = optional === true
  const isPlain = isBaseIdentifier && isPropertyIdentifier && !isComputed && !isOptional
  if (!isPlain) return null
  const { name } = property
  const isNameString = isString(name)
  if (!isNameString) return null

  return { object, propertyName: name }
}

/**
 * Checks whether a member expression is assigned, updated, deleted or looped over.
 * @param parent Parent node that determines the role of the member.
 * @param member Member expression tested against the write positions.
 * @returns True when the member sits in a write position.
 */
const isWriteTarget = (parent: Node | null, member: Node): boolean => {
  const isMissingParent = isNull(parent)
  if (isMissingParent) return false
  const isAssignment = parent.type === 'AssignmentExpression' && parent.left === member
  const isUpdate = parent.type === 'UpdateExpression' && parent.argument === member
  const isDelete = parent.type === 'UnaryExpression' && parent.operator === 'delete'
  const isLoop = (
    (parent.type === 'ForInStatement' || parent.type === 'ForOfStatement')
    && parent.left === member
  )

  return isAssignment || isUpdate || isDelete || isLoop
}

/**
 * Checks whether a member expression is invoked as a method, constructor or tag.
 * @param parent Parent node that determines the role of the member.
 * @param member Member expression tested against the call positions.
 * @returns True when the member is used as a callee.
 */
const isCallTarget = (parent: Node | null, member: Node): boolean => {
  const isMissingParent = isNull(parent)
  if (isMissingParent) return false
  const isCall = parent.type === 'CallExpression' && parent.callee === member
  const isNew = parent.type === 'NewExpression' && parent.callee === member
  const isTagged = parent.type === 'TaggedTemplateExpression' && parent.tag === member

  return isCall || isNew || isTagged
}

/**
 * Classifies a member expression as a write, a skipped call or a plain read.
 * @param parent Parent node that determines the role of the member.
 * @param member Member expression being classified.
 * @returns Member kind: `write`, `skip` or `read`.
 */
const classifyMember = (
  parent: Node | null,
  member: Node,
): MemberKind => {
  const isWrite = isWriteTarget(parent, member)
  if (isWrite) return 'write'
  const isCall = isCallTarget(parent, member)
  if (isCall) return 'skip'

  return 'read'
}

export { classifyMember, memberShapeOf }
