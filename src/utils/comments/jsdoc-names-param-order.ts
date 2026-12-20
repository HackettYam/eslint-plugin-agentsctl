/**
 * Expected-names and order machinery of the `agentsctl/jsdoc-names` mismatch tail, ported
 *  from the `eslint-plugin-jsdoc` `check-param-names` rule: the simple-name reduction, the
 *  flattened-entry replacement and the vendor bad-order detection.
 * @file jsdoc-names-param-order.ts
 */

import { isEquals, isUndefined } from '../predicates.js'

import type { ParamCheckEnv } from './jsdoc-names-param-check-types.js'
import type { MismatchData } from './jsdoc-names-param-mismatch-types.js'
import { renderExpectedName } from './jsdoc-names-param-render.js'
import type { ParamNameInfo } from './jsdoc-names-param-types.js'
import { getSimpleParameterName, isFlattenedParam } from './jsdoc-names-params-guards.js'

/**
 * Builds the expected-names list of the mismatch message: flattened-root entries are
 *  replaced by the documented non-nested name at the same position, and the `this` entry
 *  is filtered unless it is documented (the vendor tuple-replacement mapping).
 * @param env Check environment of the block.
 * @param actualNames Documented non-nested param names, trimmed.
 * @returns The expected entries of the signature in their documented order.
 */
const buildExpectedNames = (
  env: ParamCheckEnv,
  actualNames: string[],
): ParamNameInfo[] => {
  const { documentsThis, functionParameterNames } = env

  return functionParameterNames.map((item, idx) => {
    const isRootedEntry = isFlattenedParam(item)

    return isRootedEntry ? actualNames.at(idx) ?? '' : item
  }).filter((item) => {
    return documentsThis || !isEquals(item, 'this')
  })
}

/**
 * Compares the sorted documented names against the sorted expected simple names (the
 *  vendor multiset comparison of the `isBadParamOrder` prelude).
 * @param actualNames Documented non-nested param names, trimmed.
 * @param simpleNames Expected simple names, in signature order.
 * @returns True when both lists carry the same names in sorted order.
 */
const isSameNameMultiset = (
  actualNames: string[],
  simpleNames: string[],
): boolean => {
  const sortedActual = [...actualNames].sort()
  const sortedExpected = [...simpleNames].sort()

  return sortedActual.every((name, index) => {
    return isEquals(name, sortedExpected[index])
  })
}

/**
 * Compares the documented names against the expected simple names at length, multiset and
 *  position level (the vendor order-tail comparisons after the simple-name prelude).
 * @param actualNames Documented non-nested param names, trimmed.
 * @param simpleNames Expected simple names, in signature order.
 * @returns True when the documented names are the expected ones in another order.
 */
const isNameOrderMismatch = (
  actualNames: string[],
  simpleNames: string[],
): boolean => {
  const isSameLength = isEquals(actualNames.length, simpleNames.length)
  if (!isSameLength) {
    return false
  }

  const isSameMultiset = isSameNameMultiset(actualNames, simpleNames)
  if (!isSameMultiset) {
    return false
  }

  return actualNames.some((name, index) => {
    return !isEquals(name, simpleNames[index])
  })
}

/**
 * Builds the placeholder data of the mismatch message (the vendor `Expected ... Got ...`
 *  rendering).
 * @param env Check environment of the block.
 * @param actualNames Documented non-nested param names, trimmed.
 * @returns The actual and expected name lists joined on commas.
 */
export const buildMismatchData = (
  env: ParamCheckEnv,
  actualNames: string[],
): MismatchData => {
  const expectedNames = buildExpectedNames(env, actualNames)

  return {
    actual: actualNames.join(', '),
    expected: expectedNames.map(renderExpectedName).join(', '),
  }
}

/**
 * Detects the vendor bad-order state (the `isBadParamOrder` prelude): only simple names on
 *  both sides, the same multiset in a different position order.
 * @param env Check environment of the block.
 * @param actualNames Documented non-nested param names, trimmed.
 * @returns True when the documented names are the expected ones in another order.
 */
export const detectBadParamOrder = (
  env: ParamCheckEnv,
  actualNames: string[],
): boolean => {
  const { documentsThis, functionParameterNames } = env
  const simpleNames = functionParameterNames.filter((parameter) => {
    return documentsThis || !isEquals(parameter, 'this')
  }).map(getSimpleParameterName)
  const hasOnlySimpleParameterNames = simpleNames.every((name) => {
    return !isUndefined(name)
  })
  if (!hasOnlySimpleParameterNames) {
    return false
  }

  return isNameOrderMismatch(actualNames, simpleNames)
}
