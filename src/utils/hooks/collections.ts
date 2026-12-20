/**
 * Predicates for expressions that create new collections or functions on every render: array
 *  methods, global helpers and bind adapters. `useMemo`, `useCallback` and custom hooks stay
 *  stable by contract.
 * @file collections.ts
 */

import { isHookCallee } from '../components/hooks.js'
import { isNode, type Node } from '../components/node.js'
import { isString } from '../predicates.js'

import {
  BIND_HELPERS,
  COLLECTION_METHODS,
  GLOBAL_COLLECTION_METHODS,
  GLOBAL_COLLECTIONS,
  NEW_COLLECTIONS,
} from './collection-constants.js'
import { unwrap } from './expressions.js'
import { memberName } from './member.js'

/**
 * Checks whether the call is a global collection builder such as
 *  `Object.keys(...)` or `Array.from(...)`.
 * @param callee Function invoked at the call site being classified.
 * @param name Static method name resolved from the member expression.
 * @returns True when the receiver is `Object` or `Array` and the method
 *  builds a collection.
 */
const isGlobalCollectionCall = (callee: Node, name: string): boolean => {
  const { object } = callee
  if (!isNode(object)) return false
  const isIdentifier = object.type === 'Identifier'
  if (!isIdentifier) return false
  const { name: globalName } = object
  const isGlobal = isString(globalName) && GLOBAL_COLLECTIONS.has(globalName)
  const isMethod = GLOBAL_COLLECTION_METHODS.has(name)

  return isGlobal && isMethod
}

/**
 * Checks whether the constructor creates a collection such as
 *  `new Map()` or `new Set()`.
 * @param callee Constructor expression evaluated against the collection
 *  catalog.
 * @returns True when the constructor belongs to the known collection
 *  set.
 */
const isNewCollection = (callee: Node): boolean => {
  const isIdentifier = callee.type === 'Identifier'
  if (!isIdentifier) return false
  const { name } = callee

  return isString(name) && NEW_COLLECTIONS.has(name)
}

/**
 * Checks whether a member call returns a new collection, skipping hook
 *  callees.
 * @param callee Member expression whose method name decides the
 *  classification.
 * @returns True when the method produces a fresh collection or object.
 */
const isCollectionMethodCall = (callee: Node): boolean => {
  const isHook = isHookCallee(callee)
  if (isHook) return false
  const isMember = callee.type === 'MemberExpression'
  if (!isMember) return false
  const name = memberName(callee)
  const isName = isString(name)
  if (!isName) return false

  return COLLECTION_METHODS.has(name) || isGlobalCollectionCall(callee, name)
}

/**
 * Checks whether the call or construction builds a new array, object
 *  or collection.
 * @param value Expression unwrapped and classified as call or
 *  construction.
 * @returns True when the expression yields a new collection reference.
 */
export const isCollectionCall = (value: Node): boolean => {
  const node = unwrap(value)
  const isCall = node.type === 'CallExpression'
  const isNew = node.type === 'NewExpression'
  if (!isCall && !isNew) return false
  const { callee } = node
  if (!isNode(callee)) return false
  const isConstruction = isNew
  if (isConstruction) return isNewCollection(callee)

  return isCollectionMethodCall(callee)
}

/**
 * Checks whether the call is a bind adapter such as `bindArg` or
 *  `bindValue`.
 * @param value Expression unwrapped before reading its callee
 *  identifier.
 * @returns True when the callee belongs to the bind helper catalog.
 */
export const isBindCall = (value: Node): boolean => {
  const node = unwrap(value)
  const isCall = node.type === 'CallExpression'
  if (!isCall) return false
  const { callee } = node
  if (!isNode(callee)) return false
  const isIdentifier = callee.type === 'Identifier'
  if (!isIdentifier) return false
  const { name } = callee

  return isString(name) && BIND_HELPERS.has(name)
}
