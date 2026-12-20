/**
 * Classifies each hook return value as a direct callback, a derived collection, an inline
 *  condition or a stable value by resolving local identifiers against their initializers.
 * @file stability-classify.ts
 */

import { isNode, type Node } from '../components/node.js'
import {
  isGreaterThan,
  isNull,
  isString,
} from '../predicates.js'

import { isBindCall, isCollectionCall } from './collections.js'
import {
  isCollectionLiteral,
  isConditionValue,
  isFunctionValue,
  unwrap,
} from './expressions.js'
import { MAX_DEPTH } from './stability-constants.js'
import { hasReferenceOperand } from './stability-reference.js'
import type { StabilityContext, ValueKind } from './stability-types.js'

/**
 * Labels an inline return expression as a callback, collection or condition, or null when nothing
 *  derived matches.
 * @param node AST node holding the returned expression, inspected for function, logical, bind and
 *  collection shapes.
 * @returns One of the derived value kinds, or null when no inline derivation matches.
 */
const inlineKindOf = (node: Node): ValueKind | null => {
  const isFunction = isFunctionValue(node)
  if (isFunction) return 'callback'
  const isLogicalReference = hasReferenceOperand(node)
  if (isLogicalReference) return 'collection'
  const isCondition = isConditionValue(node)
  if (isCondition) return 'condition'
  const isBind = isBindCall(node)
  if (isBind) return 'callback'
  const isCollection = isCollectionLiteral(node) || isCollectionCall(node)
  if (isCollection) return 'collection'

  return null
}

/**
 * Resolves an identifier node to the local declaration recorded in the hook context.
 * @param node AST node under inspection; only an `Identifier` with a string name is resolved.
 * @param contextOfValue Stability context whose `declarations` map links each local name to its
 *  declaring node.
 * @returns Declaring node bound to the identifier, or null for non-identifiers and unknown names.
 */
const declarationOf = (
  node: Node,
  contextOfValue: StabilityContext,
): Node | null => {
  const isIdentifier = node.type === 'Identifier'
  if (!isIdentifier) return null
  const { name } = node
  const isName = isString(name)

  return isName ? contextOfValue.declarations.get(name) ?? null : null
}

/**
 * Reads the initializer expression of a local declaration, skipping function declarations.
 * @param declaration Variable declaration node whose `init` field is read.
 * @returns Initializer node of the declaration, or null when it has none or declares a function.
 */
const initOf = (declaration: Node): Node | null => {
  const isFunction = declaration.type === 'FunctionDeclaration'
  if (isFunction) return null
  const { init } = declaration
  if (!isNode(init)) return null

  return init
}

/**
 * Classifies a returned expression by walking local identifier indirections until a concrete value
 *  kind appears.
 * @param value Expression returned by the hook, unwrapped before the inline classification.
 * @param contextOfValue Stability context with the local declaration map and the report
 *  bookkeeping.
 * @param depth Current indirection level, compared against `MAX_DEPTH` to stop runaway chains.
 * @returns Resolved value kind: `callback`, `collection`, `condition` or `stable`.
 */
export const classifyValue = (
  value: Node,
  contextOfValue: StabilityContext,
  depth = 0,
): ValueKind => {
  const isTooDeep = isGreaterThan(depth, MAX_DEPTH)
  if (isTooDeep) return 'stable'
  const inlineKind = inlineKindOf(unwrap(value))
  const hasInlineKind = !isNull(inlineKind)
  if (hasInlineKind) return inlineKind
  const declaration = declarationOf(unwrap(value), contextOfValue)
  if (!declaration) return 'stable'
  const isFunction = declaration.type === 'FunctionDeclaration'
  if (isFunction) return 'callback'
  const init = initOf(declaration)
  if (!init) return 'stable'

  return classifyValue(
    init,
    contextOfValue,
    depth + 1,
  )
}
