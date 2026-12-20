/**
 * Filters repeated property reads without writes and assembles the groups the fix reports.
 * @file repeated-census-groups.ts
 */

import type { Scope } from 'eslint'

import type { Node } from '../components/node.js'
import { isGreaterThanOrEquals, isUndefined } from '../predicates.js'

import type { CensusState } from './repeated-census-types.js'
import { MIN_REPEATED_ACCESSES } from './repeated-constants.js'
import type { RepeatedGroup } from './repeated-types.js'

/**
 * Checks whether a property of a param variable was written somewhere in the body.
 * @param state Census state holding the unsafe keys per variable.
 * @param variable Param variable whose written properties are checked.
 * @param propertyName Property name tested against the unsafe set.
 * @returns True when the property was written and must not be destructured.
 */
const isUnsafeKey = (
  state: CensusState,
  variable: Scope.Variable,
  propertyName: string,
): boolean => state.unsafeKeys.get(variable)?.has(propertyName) ?? false

/**
 * Checks whether a param binding is reassigned, which invalidates every destructuring of it.
 * @param state Census state holding the reassigned variables.
 * @param variable Param variable tested against the unsafe variable set.
 * @returns True when the binding was reassigned.
 */
const isUnsafeVariable = (state: CensusState, variable: Scope.Variable): boolean => (
  state.unsafeVariables.has(variable)
)

/**
 * Assembles a report group from a variable, its property name and the recorded accesses.
 * @param variable Param variable that the reads belong to.
 * @param propertyName Property read repeatedly through the param.
 * @param accesses Member expression nodes recorded for that property.
 * @returns Group ready to be reported and fixed.
 */
const groupOf = (
  variable: Scope.Variable,
  propertyName: string,
  accesses: Node[],
): RepeatedGroup => (
  {
    accesses,
    paramName: variable.name,
    paramVariable: variable,
    propertyName,
  }
)

/**
 * Collects the repeated, unwritten properties of one variable as report groups.
 * @param state Census state with the grouped accesses per variable.
 * @param variable Param variable whose properties are evaluated.
 * @returns Groups for properties read at least twice without writes.
 */
const groupsForVariable = (state: CensusState, variable: Scope.Variable): RepeatedGroup[] => {
  const groups: RepeatedGroup[] = []
  const isUnsafe = isUnsafeVariable(state, variable)
  if (isUnsafe) return groups
  const byProperty = state.groups.get(variable)
  const isMissing = isUndefined(byProperty)
  if (isMissing) return groups
  for (const [propertyName, accesses] of byProperty) {
    const isRepeated = isGreaterThanOrEquals(accesses.length, MIN_REPEATED_ACCESSES)
    const hasWrite = isUnsafeKey(
      state,
      variable,
      propertyName,
    )
    if (isRepeated && !hasWrite) {
      groups.push(groupOf(
        variable,
        propertyName,
        accesses,
      ))
    }
  }

  return groups
}

/**
 * Collects every report group of the census in the order the variables were first read.
 * @param state Census state holding the grouped accesses.
 * @returns All groups with repeated unwritten properties.
 */
export const groupsOf = (state: CensusState): RepeatedGroup[] => {
  const groups: RepeatedGroup[] = []
  for (const variable of state.groups.keys()) {
    groups.push(...groupsForVariable(state, variable))
  }

  return groups
}
