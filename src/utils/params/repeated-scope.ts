/**
 * Collects the busy names around a function shared by `prefer-param-destructuring`, preventing
 *  the fix local name from shadowing a module or function binding, or an external reference.
 * @file repeated-scope.ts
 */

import type { Rule, Scope } from 'eslint'

import { isNull } from '../predicates.js'

/**
 * Collects variable and reference names from a scope and all its descendants.
 * @param scope Scope whose own bindings and references are added to the set.
 * @param names Mutable set that receives every name found while descending.
 */
const addScopeNames = (scope: Scope.Scope, names: Set<string>): void => {
  for (const variable of scope.variables) names.add(variable.name)
  for (const reference of scope.references) names.add(reference.identifier.name)
  for (const child of scope.childScopes) addScopeNames(child, names)
}

/**
 * Walks the upper scopes and collects their bindings, skipping the global scope.
 * @param scope Scope whose ancestors are visited; `null` stops the recursion.
 * @param names Mutable set that receives the binding names of every upper scope.
 */
const addUpperNames = (scope: Scope.Scope | null, names: Set<string>): void => {
  const isMissing = isNull(scope)
  if (isMissing) return
  const isGlobal = scope.type === 'global'
  if (!isGlobal) {
    for (const variable of scope.variables) names.add(variable.name)
  }
  addUpperNames(scope.upper, names)
}

/**
 * Collects the names the fix must not reuse inside the given function.
 * @param context Rule context used to acquire the function scope from the scope
 *  manager.
 * @param fn Function node whose scope and upper scopes provide the busy names.
 * @returns Set with variables and references of the function plus the outer
 *  bindings.
 */
export const takenNamesOf = (context: Rule.RuleContext, fn: Rule.Node): Set<string> => {
  const { sourceCode: { scopeManager } } = context
  const functionScope = scopeManager.acquire(fn)
  const names = new Set<string>()
  const isMissingScope = isNull(functionScope)
  if (isMissingScope) return names
  addScopeNames(functionScope, names)
  addUpperNames(functionScope.upper, names)

  return names
}
