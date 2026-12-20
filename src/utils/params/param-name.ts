/**
 * Chooses the identifier that replaces a destructured param, using `props` for components and
 *  camelCase type names otherwise.
 * @file param-name.ts
 */

import type { Node } from '../components/node.js'
import { isLessThan, isNull } from '../predicates.js'

import {
  FIRST_SUFFIX,
  GENERIC_TYPES,
  MIN_NAME_LENGTH,
  RESERVED,
} from './param-name-constants.js'
import { typeNameOf } from './param-name-type.js'

/**
 * Lowers the first character of a type name, turning `PlanIdentity` into `planIdentity`.
 * @param value Name whose first character is lowercased.
 * @returns Name with a lowercase first character.
 */
const lowerFirst = (value: string): string => `${value.slice(0, 1).toLowerCase()}${value.slice(1)}`

/**
 * Derives the identifier candidate from the annotated type name.
 * @param typeName Type annotation name that feeds the camelCase candidate.
 * @returns Lowercased type name, or `props` for component and reserved names.
 */
const candidateOfType = (typeName: string): string => {
  const usesProps = typeName.endsWith('Props') || GENERIC_TYPES.has(typeName)
  if (usesProps) return 'props'
  const candidate = lowerFirst(typeName)
  const isShortName = isLessThan(candidate.length, MIN_NAME_LENGTH)
  const isReserved = RESERVED.has(candidate)
  const isUnusable = isShortName || isReserved

  return isUnusable ? 'props' : candidate
}

/**
 * Derives the parameter name candidate from the destructured pattern.
 * @param pattern Destructured node whose annotation selects the candidate.
 * @returns `args` for array patterns, else the type-derived name or `props`.
 */
const candidateOf = (pattern: Node): string => {
  const isArrayPattern = pattern.type === 'ArrayPattern'
  if (isArrayPattern) return 'args'
  const typeName = typeNameOf(pattern)
  const isUntyped = isNull(typeName)

  return isUntyped ? 'props' : candidateOfType(typeName)
}

/**
 * Appends the first free numeric suffix to a candidate name.
 * @param base Candidate name that may already be bound.
 * @param taken Names already used inside the function scope.
 * @returns Free name: the base itself or the base plus a numeric suffix.
 */
const uniqueOf = (base: string, taken: Set<string>): string => {
  if (!taken.has(base)) return base
  let suffix = FIRST_SUFFIX
  while (taken.has(`${base}${suffix}`)) {
    suffix += 1
  }

  return `${base}${suffix}`
}

/**
 * Picks a unique parameter name for one destructured pattern.
 * @param pattern Destructured node whose annotation seeds the candidate.
 * @param taken Names already in use that the suffix search must avoid.
 * @returns Candidate name made unique with a numeric suffix when needed.
 */
export const paramNameOf = (
  pattern: Node,
  taken: Set<string>,
): string => uniqueOf(candidateOf(pattern), taken)
