/**
 * Locates the parameters of the declared function and walks its body for the
 *  `prefer-param-destructuring` census.
 * @file repeated-census.ts
 */

import type { Rule, Scope } from 'eslint'

import { asLooseNode, isNode } from '../components/node.js'
import { asArray, isNull } from '../predicates.js'

import { groupsOf } from './repeated-census-groups.js'
import { createCensus } from './repeated-census-state.js'
import type { CensusState } from './repeated-census-types.js'
import { walkNode } from './repeated-census-walk.js'
import { isSafeParam } from './repeated-param-guard.js'
import type { RepeatedGroup, VariableResolver } from './repeated-types.js'

/**
 * Collects the scoped variables declared by the safe `Identifier` parameters of
 *  a function.
 * @param fn Function node whose parameter list is inspected for safe bindings.
 * @param scope Scope acquired for the function, searched for the variables bound
 *  by those parameters.
 * @returns Set of scope variables whose identifiers come from the safe
 *  parameters.
 */
const paramVariablesOf = (fn: Rule.Node, scope: Scope.Scope): Set<Scope.Variable> => {
  const paramNodes = new Set<object>()
  const { params } = asLooseNode(fn)
  for (const param of asArray(params)) {
    const isSafe = isNode(param) && isSafeParam(param)
    if (isSafe) paramNodes.add(param)
  }
  const variables = new Set<Scope.Variable>()
  for (const variable of scope.variables) {
    const isParam = variable.identifiers.some((identifier) => paramNodes.has(identifier))
    if (isParam) variables.add(variable)
  }

  return variables
}

/**
 * Builds the access census for a function, starting from its body and parameter
 *  bindings.
 * @param context Rule context that provides the scope manager used to acquire the
 *  function scope.
 * @param fn Function node whose body is walked and whose params seed the census.
 * @param resolver Lazy resolver that maps identifier nodes to their declared
 *  variables.
 * @returns Populated `CensusState`, or an empty census when the scope or body is
 *  missing.
 */
export const censusOf = (
  context: Rule.RuleContext,
  fn: Rule.Node,
  resolver: VariableResolver,
): CensusState => {
  const scope = context.sourceCode.scopeManager.acquire(fn)
  const isMissingScope = isNull(scope)
  if (isMissingScope) return createCensus(new Set<Scope.Variable>())
  const paramVariables = paramVariablesOf(fn, scope)
  const state = createCensus(paramVariables)
  const { body } = asLooseNode(fn)
  walkNode(
    state,
    resolver,
    { parent: null, value: body },
  )

  return state
}

/**
 * Returns the repeated property groups detected in the parameters of a function.
 * @param context Rule context used to reach the scope manager for the function.
 * @param fn Function node whose parameter accesses are grouped for reporting.
 * @param resolver Lazy resolver that grounds each identifier in its scope
 *  variable.
 * @returns Groups of repeated accesses, each carrying parameter name, property
 *  and nodes.
 */
export const repeatedGroupsOf = (
  context: Rule.RuleContext,
  fn: Rule.Node,
  resolver: VariableResolver,
): RepeatedGroup[] => groupsOf(censusOf(
  context,
  fn,
  resolver,
))
