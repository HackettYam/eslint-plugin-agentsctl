/**
 * Collect local binding names from parameter and declarator patterns to detect shadowing in
 *  raw predicates.
 * @file shadowing-patterns.ts
 */

import { SKIP_KEYS } from '../ast/traversal.js'
import { isRecord, isString } from '../predicates.js'

/** Describe a pattern that carries an explicit string `name` from an identifier binding. */
type NamedPattern = { name: string }

/**
 * Describe a loose pattern node with an optional `name`, an optional `type` and an open index
 *  signature.
 */
type LoosePattern = {
  [key: string]: unknown,
  name?: string,
  type?: string,
}

const isIdentifierPattern = (pattern: LoosePattern): pattern is LoosePattern & NamedPattern => (
  pattern.type === 'Identifier' && isString(pattern.name)
)

const isNestedPattern = (value: unknown): value is LoosePattern => (
  isRecord(value) && 'type' in value
)

/**
 * Collect every binding name reachable through a parameter or declarator pattern.
 * @param pattern Pattern value to scan; identifiers are added directly while object, array, rest
 *  and default containers are descended.
 * @param names Mutable set that receives each discovered binding name, shared across the recursive
 *  walk.
 */
export const collectPattern = (pattern: unknown, names: Set<string>): void => {
  const typed = pattern as LoosePattern | null | undefined
  if (!typed) return
  if (isIdentifierPattern(typed)) {
    names.add(typed.name)

    return
  }
  for (const [key, value] of Object.entries(typed)) {
    if (SKIP_KEYS.has(key)) continue
    if (Array.isArray(value)) {
      for (const item of value) collectPattern(item, names)
      continue
    }
    if (!isNestedPattern(value)) continue
    collectPattern(value, names)
  }
}
