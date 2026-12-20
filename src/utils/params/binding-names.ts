/**
 * Collects every identifier mentioned in a function so the generated param name avoids
 *  collisions.
 * @file binding-names.ts
 */

import { isNode } from '../components/node.js'

/**
 * Walks a subtree recursively and accumulates every `Identifier` name it meets.
 * @param value Value being walked, either an array, a node or a primitive leaf.
 * @param names Accumulator set that receives each identifier name.
 */
const collect = (value: unknown, names: Set<string>): void => {
  if (Array.isArray(value)) {
    for (const entry of value) collect(entry, names)

    return
  }
  if (!isNode(value)) return
  const isIdentifier = value.type === 'Identifier'
  if (isIdentifier) names.add(value.name as string)
  for (const [key, child] of Object.entries(value)) {
    const isParentKey = key === 'parent'
    if (isParentKey) continue
    collect(child, names)
  }
}

/**
 * Collects the identifier names already present in a function so the fix picks a free name.
 * @param value Function node whose subtree is walked for identifier names.
 * @returns Set of names already used anywhere in the function.
 */
export const bindingNamesOf = (value: unknown): Set<string> => {
  const names = new Set<string>()
  collect(value, names)

  return names
}
