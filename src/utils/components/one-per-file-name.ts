/**
 * Resolve the binding name of a function from its own id or from the enclosing declarator.
 * @file one-per-file-name.ts
 */

import { isString } from '../predicates.js'

import { isNode, type Node } from './node.js'
import type { FnLikeNode } from './one-per-file-types.js'

/**
 * Read the `name` string from an AST binding part and fall back to an empty string.
 * @param part Declarator id or function id; only identifier-like objects with a string `name`
 *  produce a value.
 * @returns The binding name when available, otherwise `''` so callers can chain fallbacks.
 */
const bindingName = (part: unknown): string => {
  if (!isNode(part)) return ''
  const { name } = part
  if (isString(name)) return name

  return ''
}

/**
 * Resolve a function name from its own id, falling back to the enclosing declarator.
 * @param fn Function-like node; a named function expression or declaration supplies its own binding
 *  first.
 * @param declarator Enclosing variable declarator used when the function is anonymous, typically
 *  `const X = () => ...`.
 * @returns First available binding name, or `''` when neither the function nor the declarator is
 *  named.
 */
const fnName = (fn: FnLikeNode, declarator: unknown): string => {
  const { id: declarationId } = fn
  const declaratorId = (declarator as Node | undefined)?.id

  return bindingName(declarationId) || bindingName(declaratorId)
}

export { fnName }
