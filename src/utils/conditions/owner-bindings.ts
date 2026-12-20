/**
 * Resolve the binding name of a predicate owner from its declarator, object key or assignment
 *  target.
 * @file owner-bindings.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { asLooseNode } from '../components/node.js'
import { isString } from '../predicates.js'

import { KEY_PARENT_TYPES } from './owner-constants.js'

const nameOf = (part: unknown): string | null => {
  const named = part as { name?: string } | null | undefined
  if (!named) return null
  const { name } = named
  if (isString(name)) return name

  return null
}

const declaratorNameOf = (parent: Rule.Node, fn: Rule.Node): string | null => {
  const { id, init } = asLooseNode(parent)
  const bindsFn = init === fn
  if (!bindsFn) return null

  return nameOf(id)
}

const keyBindingNameOf = (parent: Rule.Node, fn: Rule.Node): string | null => {
  const { key, value } = asLooseNode(parent)
  const bindsFn = value === fn
  if (!bindsFn) return null

  return nameOf(key)
}

const assignmentNameOf = (parent: Rule.Node, fn: Rule.Node): string | null => {
  const { left, right } = asLooseNode(parent)
  const bindsFn = right === fn
  if (!bindsFn) return null

  return nameOf(left)
}

/**
 * Resolve the binding name contributed by an owner function's parent node.
 * @param parent Parent of the owner function; declarators, property-like keys and assignments each
 *  have a naming path.
 * @param fn Owner function used to confirm the parent actually binds this function before reading a
 *  name.
 * @returns Resolved binding name, or `null` when the parent does not name the function.
 */
const parentBindingName = (parent: Rule.Node, fn: Rule.Node): string | null => {
  const parentType = typeOf(parent)
  const bindsDeclarator = parentType === 'VariableDeclarator'
  const bindsKey = KEY_PARENT_TYPES.includes(parentType)
  const bindsAssignment = parentType === 'AssignmentExpression'
  if (bindsDeclarator) return declaratorNameOf(parent, fn)
  if (bindsKey) return keyBindingNameOf(parent, fn)
  if (bindsAssignment) return assignmentNameOf(parent, fn)

  return null
}

/**
 * Re-export the binding name helpers that the predicate owner walk consumes.
 */
export { nameOf, parentBindingName }
