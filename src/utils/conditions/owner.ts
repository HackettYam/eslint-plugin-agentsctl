/**
 * Detect predicate owners so return statements inside named conditions are exempt from
 *  re-reporting.
 * @file owner.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { asLooseNode } from '../components/node.js'
import { isNull } from '../predicates.js'

import { nameOf, parentBindingName } from './owner-bindings.js'
import {
  CONDITION_NAME,
  FUNCTION_LIKE,
  PREDICATE_PREFIX,
} from './owner-constants.js'
import { declaresBooleanReturn, isGetterBinding } from './owner-figures.js'
import type { OwnerContext } from './owner-types.js'

/**
 * Resolve the name of a predicate owner from its own id or its parent binding.
 * @param fn Function-like node; a named declaration wins, otherwise the parent declarator, key or
 *  assignment supplies the name.
 * @returns Owner name, or `null` when neither the function nor its parent provides one.
 */
const ownerNameOf = (fn: Rule.Node): string | null => {
  const { id: ownId } = asLooseNode(fn)
  const ownName = nameOf(ownId)
  const hasOwnName = !isNull(ownName)
  if (hasOwnName) return ownName
  const { parent } = fn
  if (!parent) return null

  return parentBindingName(parent, fn)
}

/**
 * Test whether a binding name reads as a condition through prefix or exact alias.
 * @param name Binding name to classify; camel predicate prefixes and exact condition aliases both
 *  count.
 * @returns True for names like `isReady` or `matches`, false for unrelated identifiers.
 */
const isPredicateName = (name: string): boolean => (
  PREDICATE_PREFIX.test(name) || CONDITION_NAME.test(name)
)

/**
 * Decide whether a function defines a named condition and therefore owns its returns.
 * @param fn Candidate owner function; getter bindings and `: boolean` return annotations qualify
 *  directly.
 * @param name Resolved binding name; a predicate-style name qualifies the owner when the other
 *  figures do not match.
 * @returns True when the function is a condition definition, false when its returns belong to
 *  ordinary logic.
 */
export const isPredicateOwner = (fn: Rule.Node, name: string | null): boolean => (
  declaresBooleanReturn(fn) || isGetterBinding(fn)
  || (!isNull(name) && isPredicateName(name))
)

/**
 * Walk ancestor functions until the first one bound to a name and return it as the owner.
 * @param node Node whose ancestry is inspected; traversal passes through anonymous callbacks until
 *  a named function-like ancestor appears.
 * @returns Owner function and its condition name, or `null` when no named ancestor exists.
 */
export const namedOwnerOf = (node: Rule.Node): OwnerContext | null => {
  let { parent: current } = node
  while (current) {
    const ancestor = current
    const isFunctionLike = FUNCTION_LIKE.has(typeOf(ancestor))
    if (isFunctionLike) {
      const name = ownerNameOf(ancestor)
      const hasName = !isNull(name)
      if (hasName) return { fn: ancestor, name }
    }
    ({ parent: current } = ancestor)
  }

  return null
}
