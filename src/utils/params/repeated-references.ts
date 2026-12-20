/**
 * Resolves references shared by `prefer-param-destructuring`: finds the real variable behind
 *  each `Identifier` through the scope manager. This is the base for telling a parameter apart
 *  from a callback shadow.
 * @file repeated-references.ts
 */

import type { Rule, Scope } from 'eslint'

import type { Node } from '../components/node.js'
import { isUndefined } from '../predicates.js'

import type {
  ReferenceMap,
  VariableResolver,
} from './repeated-types.js'

/**
 * Indexes every reference of the program scopes by its identifier node.
 * @param scopes Scope list walked to gather the references of the analysed
 *  source.
 * @returns Map from identifier node to the scope reference that resolves it.
 */
const collectReferences = (scopes: Scope.Scope[]): ReferenceMap => {
  const references = new Map<unknown, Scope.Reference>()
  for (const scope of scopes) {
    for (const reference of scope.references) {
      references.set(reference.identifier, reference)
    }
  }

  return references
}

/**
 * Resolves the variable behind an identifier using the collected reference map.
 * @param references Index that maps each identifier node to its recorded scope
 *  reference.
 * @param node Identifier node whose resolved variable is requested.
 * @returns Declared variable, or `null` when the node has no recorded reference.
 */
const resolveReference = (references: ReferenceMap, node: Node): Scope.Variable | null => {
  const reference = references.get(node)
  const isMissing = isUndefined(reference)
  if (isMissing) return null

  return reference.resolved
}

/**
 * Creates a lazy resolver reused across the whole rule run.
 * @param context Rule context whose scope manager supplies the references on
 *  first use.
 * @returns Function that resolves an identifier to its variable, caching the
 *  reference index.
 */
export const createVariableResolver = (context: Rule.RuleContext): VariableResolver => {
  let references: ReferenceMap | null = null

  return (node) => {
    references ??= collectReferences(context.sourceCode.scopeManager.scopes)

    return resolveReference(references, node)
  }
}
