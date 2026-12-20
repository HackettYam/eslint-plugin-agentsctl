/**
 * Documents the metrics and findings of the threshold and literalness contract: exact 100 per
 *  metric, non-empty and LITERAL `include` (inline array) declaring the globs required by
 *  option, and a literal `exclude` with only allowlisted entries (the allowlist is opt-in:
 *  without the option the exclude check does not run). Support for `coverage-contract.ts`.
 * @file coverage-metrics.ts
 */

import type { Rule } from 'eslint'

import { isNull, isUndefined } from '../predicates.js'

import { COVERAGE_METRICS } from './coverage-constants.js'
import { isLiteral100, literalArrayEntries } from './coverage-literals.js'
import {
  type CoverageFinding,
  type PropPair,
} from './coverage-object-types.js'
import { namedProps } from './coverage-object.js'

/**
 * Detects an empty `include` array that leaves the covered layer undeclared.
 * @param value Node tested for an empty `ArrayExpression`.
 * @returns `true` when the array expression holds no elements.
 */
const isEmptyInclude = (value: Rule.Node): boolean => (
  value.type === 'ArrayExpression' && value.elements.length === 0
)

/**
 * Checks the `include`: present, non-empty, LITERAL and declaring every required
 *  glob.
 * @param coverageProps Named properties of the coverage object, searched for
 *  `include`.
 * @param coverageNode Coverage object node that anchors missing-property reports.
 * @param includeRequired Globs the include must declare to keep every covered
 *  layer visible.
 * @returns Findings for a missing, empty, non-literal or incomplete include.
 */
export const includeFindings = (
  coverageProps: readonly PropPair[],
  coverageNode: Rule.Node,
  includeRequired: readonly string[],
): CoverageFinding[] => {
  const include = coverageProps.find(({ name }) => name === 'include')
  const hasInclude = !isUndefined(include)
  if (!hasInclude) {
    return [{
      data: {},
      messageId: 'includeRequired',
      node: coverageNode,
    }]
  }
  const includeIsEmpty = isEmptyInclude(include.value)
  if (includeIsEmpty) {
    return [{
      data: {},
      messageId: 'includeRequired',
      node: include.value,
    }]
  }
  const entries = literalArrayEntries(include.value)
  const notLiteral = isNull(entries)
  if (notLiteral) {
    return [{
      data: {},
      messageId: 'includeLiteral',
      node: include.value,
    }]
  }

  return includeRequired.flatMap((pattern) => (
    entries.includes(pattern)
      ? []
      : [{
        data: { pattern },
        messageId: 'includeScope',
        node: include.value,
      }]
  ))
}

/**
 * Checks the `exclude`: literal and holding only allowlisted entries.
 * @param coverageProps Named properties of the coverage object, searched for
 *  `exclude`.
 * @param allowExclude Allowlisted exclude globs; `undefined` disables the check.
 * @returns Findings for a non-literal exclude and for every forbidden entry.
 */
export const excludeFindings = (
  coverageProps: readonly PropPair[],
  allowExclude: readonly string[] | undefined,
): CoverageFinding[] => {
  const notEnforced = isUndefined(allowExclude)
  if (notEnforced) return []
  const exclude = coverageProps.find(({ name }) => name === 'exclude')
  const hasExclude = !isUndefined(exclude)
  if (!hasExclude) return []
  const entries = literalArrayEntries(exclude.value)
  const notLiteral = isNull(entries)
  if (notLiteral) {
    return [{
      data: {},
      messageId: 'excludeLiteral',
      node: exclude.value,
    }]
  }

  return entries.flatMap((entry) => (
    allowExclude.includes(entry)
      ? []
      : [{
        data: { pattern: entry },
        messageId: 'excludeForbidden',
        node: exclude.value,
      }]
  ))
}

/**
 * Checks the `thresholds` block: present with all four metrics at 100.
 * @param coverageProps Named properties of the coverage object, searched for
 *  `thresholds`.
 * @param coverageNode Coverage object node that anchors missing-threshold reports.
 * @returns Findings for a missing block, a missing metric or a non-100 value.
 */
export const thresholdFindings = (
  coverageProps: readonly PropPair[],
  coverageNode: Rule.Node,
): CoverageFinding[] => {
  const thresholds = coverageProps.find(({ name }) => name === 'thresholds')
  const hasThresholds = !isUndefined(thresholds)
  if (!hasThresholds) {
    return [{
      data: {},
      messageId: 'thresholdsRequired',
      node: coverageNode,
    }]
  }
  const thresholdProps = namedProps(thresholds.value)

  return COVERAGE_METRICS.flatMap((metric) => {
    const entry = thresholdProps.find(({ name }) => name === metric)
    const isMissing = isUndefined(entry)
    if (isMissing) {
      return [{
        data: { metric },
        messageId: 'metricRequired',
        node: thresholds.value,
      }]
    }
    const notExact = !isLiteral100(entry.value)
    if (notExact) {
      return [{
        data: { metric },
        messageId: 'metricNot100',
        node: entry.value,
      }]
    }

    return []
  })
}
