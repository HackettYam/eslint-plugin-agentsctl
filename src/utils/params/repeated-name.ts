/**
 * Selects the local name for the destructuring shared by `prefer-param-destructuring`: keeps
 *  the property name when free, otherwise derives `<param><Prop>` with a numeric suffix.
 * @file repeated-name.ts
 */

import { FIRST_SUFFIX } from './param-name-constants.js'
import { ACCESS_RESERVED } from './repeated-name-constants.js'

/**
 * Capitalizes the first character of the given identifier fragment.
 * @param value Identifier fragment whose first character gets uppercased before
 *  concatenation.
 * @returns New string with the same tail and an uppercase first character.
 */
const upperFirst = (value: string): string => `${value.slice(0, 1).toUpperCase()}${value.slice(1)}`

/**
 * Derives a fallback local name from the parameter and property names.
 * @param propertyName Property name appended in upper camel case.
 * @param paramName Parameter name used as the prefix of the local binding.
 * @returns Concatenated `<param><Property>` binding candidate.
 */
const derivedOf = (propertyName: string, paramName: string): string => `${paramName}${upperFirst(propertyName)}`

/**
 * Checks whether a name is a free, non-reserved binding.
 * @param name Candidate binding name checked against the reserved list.
 * @param taken Names already bound in the surrounding function.
 * @returns True when the name is neither reserved nor taken.
 */
const isUsable = (name: string, taken: Set<string>): boolean => {
  const isReserved = ACCESS_RESERVED.has(name)
  const isTaken = taken.has(name)

  return !isReserved && !isTaken
}

/**
 * Suffixes the base name until it becomes a free binding.
 * @param base Base name that may collide with a reserved or taken name.
 * @param taken Names already bound that the suffix search must skip.
 * @returns Free name: the base or the base with its first free suffix.
 */
const uniqueOf = (base: string, taken: Set<string>): string => {
  const isFree = isUsable(base, taken)
  if (isFree) return base
  let suffix = FIRST_SUFFIX
  while (!isUsable(`${base}${suffix}`, taken)) {
    suffix += 1
  }

  return `${base}${suffix}`
}

/**
 * Selects the local binding name for one repeated property.
 * @param propertyName Property name kept as-is when it is already free.
 * @param paramName Parameter name that prefixes the derived fallback.
 * @param taken Names already bound that the chosen local name must avoid.
 * @returns Free local name, either the property or a derived variant.
 */
export const localNameOf = (
  propertyName: string,
  paramName: string,
  taken: Set<string>,
): string => {
  const isFreeProperty = isUsable(propertyName, taken)
  if (isFreeProperty) return propertyName

  return uniqueOf(derivedOf(propertyName, paramName), taken)
}
