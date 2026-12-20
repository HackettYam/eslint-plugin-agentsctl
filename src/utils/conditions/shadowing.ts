/**
 * Local binding shadowing (shared by `no-raw-predicates`): names declared LOCALLY in the file,
 *  with imports excluded. When a local binding collides with a universal helper, the fixer
 *  rewrite would resolve to that local binding (self-recursion on its own definitions), so the
 *  position is exempt and must be fixed by hand. Split surface: the binding pattern mechanics
 *  live in `shadowing-patterns`.
 * @file shadowing.ts
 */

import type { Rule } from 'eslint'

import { asArray, isString } from '../predicates.js'

import { type LooseNode } from './operands.js'
import {
  FUNCTION_LIKE,
  FUNCTION_NODES,
} from './shadowing-constants.js'
import { collectPattern } from './shadowing-patterns.js'

const collectBindingsOf = (node: LooseNode, type: string, names: Set<string>): void => {
  const isFnLike = FUNCTION_LIKE.has(type)
  const isIdHolder = type === 'VariableDeclarator' || isFnLike
  if (isIdHolder) collectPattern(node.id, names)
  const isFunctionNode = FUNCTION_NODES.has(type)
  if (!isFunctionNode) return
  for (const param of asArray(node.params)) collectPattern(param, names)
}

/**
 * Walks the bindings declared by a node (local names, imports excluded).
 * @param node Subtree whose declared binding names are collected.
 * @param names Accumulator set that receives each local name.
 * @param keys Visitor keys used to descend into child nodes.
 */
const visitBindings = (
  node: unknown,
  names: Set<string>,
  keys: Record<string, readonly string[]>,
): void => {
  const typed = node as LooseNode | null | undefined
  if (!typed) return
  const { type } = typed
  if (!isString(type)) return
  collectBindingsOf(
    typed,
    type,
    names,
  )
  for (const key of keys[type] ?? []) {
    const { [key]: child } = typed
    if (Array.isArray(child)) {
      for (const item of child) {
        visitBindings(
          item,
          names,
          keys,
        )
      }
      continue
    }
    visitBindings(
      child,
      names,
      keys,
    )
  }
}

/**
 * Names declared LOCALLY in the file (imports excluded): when a local
 *  binding collides with a universal helper, the rewrite would resolve to
 *  that local binding (self-recursion on its own definitions), so the
 *  position is exempt and must be fixed by hand.
 * @param context ESLint rule context exposing the source code.
 * @returns Set of local binding names found in the module body.
 */
export const collectLocalNames = (context: Rule.RuleContext): ReadonlySet<string> => {
  const names = new Set<string>()
  const { sourceCode } = context
  const { visitorKeys: keys } = sourceCode
  for (const stmt of sourceCode.ast.body) {
    visitBindings(
      stmt,
      names,
      keys,
    )
  }

  return names
}
