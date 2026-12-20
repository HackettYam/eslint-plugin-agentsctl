/**
 * Name rendering of the `agentsctl/jsdoc-names` mismatch messages, ported from the
 *  `eslint-plugin-jsdoc` `check-param-names` rule: the plain name rendering of the vendor
 *  template interpolations and the per-entry rendering of the expected-names list.
 * @file jsdoc-names-param-render.ts
 */

import {
  isEquals,
  isNullish,
  isNumber,
  isString,
} from '../predicates.js'

import type { ParamNameInfo } from './jsdoc-names-param-types.js'
import { isNamedParamInfo } from './jsdoc-names-params-guards.js'

/**
 * Renders the plain value of a named entry name for the vendor messages: strings and
 *  numbers stringify directly, the destructured-rest element lists join on commas and the
 *  undefined gaps render as the vendor `String(undefined)` does.
 * @param value Name value of a named entry.
 * @returns The rendered name text the vendor messages interpolate.
 */
export const renderNameValue = (
  value: string | number | Array<string | undefined> | undefined,
): string => {
  if (isString(value)) {
    return value
  }

  if (isNumber(value)) {
    return String(value)
  }

  if (Array.isArray(value)) {
    return value.map((element) => {
      return element ?? ''
    }).join(',')
  }

  return 'undefined'
}

/**
 * Renders one expected parameter-name entry for the message: rest entries carry the vendor
 *  `...` prefix and the tuple entries render their first path segment (the vendor message
 *  mapping).
 * @param expectedName Expected parameter-name entry.
 * @returns The rendered entry for the expected-names message.
 */
export const renderExpectedName = (expectedName: ParamNameInfo): string => {
  if (isNamedParamInfo(expectedName)) {
    const renderedName = renderNameValue(expectedName.name)
    const carriesRest = isEquals(expectedName.restElement, true)

    return carriesRest ? `...${renderedName}` : renderedName
  }

  if (isString(expectedName)) {
    return expectedName
  }

  if (isNullish(expectedName)) {
    return ''
  }

  return expectedName[0] ?? ''
}
