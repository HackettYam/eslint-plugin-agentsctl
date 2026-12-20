/**
 * Missing-properties scan of the destructured-root validation of `agentsctl/jsdoc-names`,
 *  ported from the `eslint-plugin-jsdoc` `check-param-names` rule: the expected-path walk
 *  with the unchecked-type prefixes, the rest-property exemption and the vendor report
 *  placements. The `checkRestProperty` relaxation is dead at its frozen value (`false`).
 * @file jsdoc-names-param-destructure-scan.ts
 */

import {
  isEquals,
  isGreaterThan,
  isGreaterThanOrEquals,
  isNullish,
} from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import { collectActualNames, collectActualTypes } from './jsdoc-names-param-actual.js'
import { ZERO_BASED_SOURCE_OFFSET } from './jsdoc-names-param-constants.js'
import type {
  MissingPropertyEntry,
  ScanMissingInput,
  ScanState,
} from './jsdoc-names-param-destructure-types.js'
import { comparePaths, pathDoesNotBeginWith } from './jsdoc-names-paths.js'

/**
 * Builds one missing root-property entry: rest properties stay exempt at the house
 *  defaults, and the report line lands on the documented tag whose name would host the
 *  property (the vendor missing-entry line computation).
 * @param state Mutable state of the missing-properties walk.
 * @param name Expected path the tags do not document.
 * @param restMarker Rest-property marker of the expected path.
 * @returns The missing entry, or `null` when the path carries a rest property.
 */
const buildMissingEntry = (
  state: ScanState,
  name: string,
  restMarker: boolean | undefined,
): MissingPropertyEntry | null => {
  // The house default `checkRestProperty: false` keeps rest properties exempt.
  if (restMarker) {
    return null
  }

  const missingIndex = state.actualNames.findIndex((actualName) => {
    return pathDoesNotBeginWith(name, actualName)
  })
  const hasMissingIndex = isGreaterThan(missingIndex, -1)
  const rawLine = state.tag.source.at(0)?.number ?? 0
  const line = (
    rawLine + ZERO_BASED_SOURCE_OFFSET
    + (hasMissingIndex ? missingIndex : state.actualNames.length)
  )
  const safeLine = isEquals(line, 0) ? 1 : line

  return {
    line: safeLine,
    name,
  }
}

/**
 * Records the unchecked-type name of one documented root property: a documented property
 *  whose type does not match the option pattern (and is not empty) stops the scan of its
 *  nested names (the vendor `notCheckingNames` push).
 * @param state Mutable state of the missing-properties walk.
 * @param name Expected path whose documented type is classified.
 * @param actualNameIdx Block index of the documented property.
 */
const trackUncheckedType = (
  state: ScanState,
  name: string,
  actualNameIdx: number,
): void => {
  const actualType = state.actualTypes.at(actualNameIdx) ?? ''
  const isUncheckedType = (
    isEquals(actualType.search(state.env.checkTypesRegex), -1)
    && !isEquals(actualType, '')
  )
  if (isUncheckedType) {
    state.notCheckingNames.push(name)
  }
}

/**
 * Scans one expected root-property path: found names classify their type and not-found
 *  paths land in the missing collector (the vendor per-name scan body).
 * @param state Mutable state of the missing-properties walk.
 * @param name Expected dotted path in flattened order.
 * @param restMarker Rest-property marker of the expected path.
 */
const scanOneEntry = (
  state: ScanState,
  name: string,
  restMarker: boolean | undefined,
): void => {
  const actualNameIdx = state.actualNames.findIndex((actualName) => {
    return comparePaths(name)(actualName)
  })
  const isFound = isGreaterThanOrEquals(actualNameIdx, 0)
  if (isFound) {
    trackUncheckedType(
      state,
      name,
      actualNameIdx,
    )

    return
  }

  const missingEntry = buildMissingEntry(
    state,
    name,
    restMarker,
  )
  if (!isNullish(missingEntry)) {
    state.missingProperties.push(missingEntry)
  }
}

/**
 * Scans the expected root-property paths for the missing documented properties (the vendor
 *  missing-properties loop): unchecked type prefixes skip their nested names and the
 *  not-found paths land in the missing collector.
 * @param input Scan missing input bundle.
 * @returns The missing entries in expected order.
 */
export const scanMissingEntries = (input: ScanMissingInput): MissingPropertyEntry[] => {
  const {
    env,
    expectedNames,
    rests,
    tag,
  } = input
  const state: ScanState = {
    actualNames: collectActualNames(env),
    actualTypes: collectActualTypes(env),
    env,
    missingProperties: [],
    notCheckingNames: [],
    tag,
  }

  for (const [idx, name] of expectedNames.entries()) {
    const isCoveredPrefix = state.notCheckingNames.some((notCheckingName) => {
      return name.startsWith(notCheckingName)
    })
    if (isCoveredPrefix) {
      continue
    }

    scanOneEntry(
      state,
      name,
      rests.at(idx),
    )
  }

  return state.missingProperties
}

/**
 * Reports the missing root-property findings over their computed placements (the vendor
 *  `Missing @param ...` loop).
 * @param env Check environment of the block.
 * @param missingProperties Missing entries with their placements.
 */
export const reportMissingProperties = (
  env: ScanMissingInput['env'],
  missingProperties: MissingPropertyEntry[],
): void => {
  for (const missingProperty of missingProperties) {
    reportJsdocFinding(env.context, env.entry, {
      data: {
        name: missingProperty.name,
        tagName: 'param',
      },
      jsdocLoc: { line: missingProperty.line },
      messageId: MESSAGE_IDS.paramMissingProperty,
    })
  }
}
