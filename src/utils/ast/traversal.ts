/**
 * Loose AST traversal mechanics: non-AST skip keys, transparent wrappers and type-subtree
 *  walks, all shared by the local rules. No reporting logic. The walk constants (key and
 *  wrapper sets) live in `traversal-constants.ts`, and their surface stays visible here through
 *  a re-export (consumers keep the original import path).
 * @file traversal.ts
 */

import type { Rule } from 'eslint'

import { isRecord } from '../predicates.js'

import { EXPRESSION_WRAPPERS, SKIP_KEYS } from './traversal-constants.js'

export { EXPRESSION_WRAPPERS, SKIP_KEYS }

/**
 * Test whether a walk value is a non-null object branch that traversal may descend into.
 * @param value Candidate value read from an AST node field; any non-null object, arrays included,
 *  counts as a branch.
 * @returns True when the value can be walked as an object branch, false for primitives and null,
 *  with a predicate that narrows the branch to the record shape.
 */
const isBranchValue = (value: unknown): value is Record<string, unknown> => isRecord(value)

/**
 * Identify the non-AST `parent` key that walks must skip before descending into a child.
 * @param key Property name about to be visited; only `parent` marks the back-reference that closes
 *  the AST cycle.
 * @returns True for the `parent` link, false for every field that belongs to the syntax tree.
 */
export const isTraversalKey = (key: string): boolean => (key === 'parent')

/**
 * Unwrap one transparent expression wrapper and return the inner expression it carries.
 * @param node AST node under inspection; only wrapper types listed in `EXPRESSION_WRAPPERS` expose
 *  an inner expression.
 * @returns The wrapped expression node, or `null` when the node is not a transparent wrapper.
 */
export const unwrapExpression = (node: Rule.Node): Rule.Node | null => {
  const { type } = node as { type: string }
  if (!EXPRESSION_WRAPPERS.has(type)) return null
  const { expression: inner } = node as { expression?: Rule.Node | undefined }

  return inner ?? null
}

/**
 * Detect an inline `TSTypeLiteral` anywhere inside a TypeScript type subtree.
 * @param value Subtree or node taken from the walk; only `TS*` nodes are descended and arrays are
 *  scanned element by element.
 * @returns True when an inline object type shape appears, false when the subtree holds only
 *  callback signatures.
 */
export const hasInlineType = (value: unknown): boolean => {
  if (!isBranchValue(value)) return false
  if (Array.isArray(value)) return value.some(hasInlineType)
  const node = value
  const isTypeLiteral = node.type === 'TSTypeLiteral'
  if (isTypeLiteral) {
    return true
  }
  const isTypeSpaceNode = typeof node.type === 'string' && node.type.startsWith('TS')
  if (!isTypeSpaceNode) {
    return false
  }

  return Object.entries(node).some(
    ([key, child]) => !SKIP_KEYS.has(key) && isBranchValue(child) && hasInlineType(child),
  )
}
