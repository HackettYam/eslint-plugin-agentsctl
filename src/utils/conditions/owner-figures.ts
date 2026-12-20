/**
 * Recognize predicate owner figures: getter bindings and functions annotated to return
 *  `boolean`.
 * @file owner-figures.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { asLooseNode, isNode } from '../components/node.js'

/**
 * Test whether a function belongs to a getter accessor whose name already reads as a condition.
 * @param fn Function-like node; its parent property node is inspected for the `get` kind marker.
 * @returns True when the parent declares a getter, false for methods, declarations and plain
 *  functions.
 */
export const isGetterBinding = (fn: Rule.Node): boolean => {
  const { parent } = fn
  const getterParent = parent as { kind?: string } | undefined

  return getterParent?.kind === 'get'
}

/**
 * Test whether a function explicitly annotates its return type as `boolean`.
 * @param fn Function-like node; its `returnType.typeAnnotation` must be a `TSBooleanKeyword` to
 *  qualify.
 * @returns True for a declared boolean predicate, false for unannotated or differently typed
 *  returns.
 */
export const declaresBooleanReturn = (fn: Rule.Node): boolean => {
  const { returnType } = asLooseNode(fn)
  const annotation = isNode(returnType) ? returnType.typeAnnotation : undefined

  return typeOf(annotation) === 'TSBooleanKeyword'
}
