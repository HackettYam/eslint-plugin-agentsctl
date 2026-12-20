/**
 * Stores the mutable census of a function: property reads per variable and the writes that
 *  block destructuring.
 * @file repeated-census-state.ts
 */

import type { Scope } from 'eslint'

import type { Node } from '../components/node.js'

import type { AccessRecord, CensusState } from './repeated-census-types.js'

/**
 * Creates an empty census for a function with its param variables and empty maps.
 * @param paramVariables Scope variables that belong to the function params.
 * @returns Census state with empty groups, unsafe keys and unsafe variables.
 */
export const createCensus = (paramVariables: Set<Scope.Variable>): CensusState => (
  {
    groups: new Map(),
    paramVariables,
    unsafeKeys: new Map(),
    unsafeVariables: new Set(),
  }
)

/**
 * Adds one read to the group of a variable and property, creating the maps on demand.
 * @param state Census state that stores the groups.
 * @param variable Param variable that the read belongs to.
 * @param record Access record carrying the property name and member node.
 */
export const recordAccess = (
  state: CensusState,
  variable: Scope.Variable,
  record: AccessRecord,
): void => {
  const byProperty = state.groups.get(variable) ?? new Map<string, Node[]>()
  const accesses = byProperty.get(record.propertyName) ?? []
  accesses.push(record.member)
  byProperty.set(record.propertyName, accesses)
  state.groups.set(variable, byProperty)
}

/**
 * Marks a property of a param variable as written so it is never destructured.
 * @param state Census state that stores the unsafe keys.
 * @param variable Param variable whose property was written.
 * @param propertyName Property name written in the body.
 */
export const markUnsafeKey = (
  state: CensusState,
  variable: Scope.Variable,
  propertyName: string,
): void => {
  const properties = state.unsafeKeys.get(variable) ?? new Set<string>()
  properties.add(propertyName)
  state.unsafeKeys.set(variable, properties)
}

/**
 * Marks a param binding as reassigned, blocking destructuring of the whole variable.
 * @param state Census state that stores the unsafe variables.
 * @param variable Param variable whose binding was reassigned.
 */
export const markUnsafeVariable = (state: CensusState, variable: Scope.Variable): void => {
  state.unsafeVariables.add(variable)
}
