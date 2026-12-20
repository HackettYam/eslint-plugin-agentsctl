/**
 * Documents the coverage contract family (`vitest-coverage-100`): every vitest/vite config
 *  declares a verifiable `test.coverage` - a non-empty LITERAL `include` (declaring the globs
 *  required by option) plus `thresholds` with the four metrics at EXACT 100 and a literal
 *  `exclude` holding only allowlisted entries. With `requireBlock` (per-app extra once its
 *  consolidated layer already runs at 100) the block is MANDATORY; a `test` imported from a
 *  constant is not statically visible, so without an inline block there is no contract.
 *  Thresholds never ratchet down.
 * @file coverage-contract.ts
 */

import type { Rule } from 'eslint'

import { isUndefined } from '../predicates.js'

import {
  excludeFindings,
  includeFindings,
  thresholdFindings,
} from './coverage-metrics.js'
import type {
  CoverageFinding,
  PropPair,
} from './coverage-object-types.js'
import { namedProps } from './coverage-object.js'

/** Describes the options of `vitest-coverage-100`. */
export type VitestCoverage100Options = {
  /**
   * Allowlisted `coverage.exclude` globs (`[]` blocks every exclude; without the
   *  option the exclude check does not run).
   */
  allowExclude?: string[],

  /** Globs the declared `include` must keep (anti-narrowing). */
  includeRequired?: string[],

  /** Whether declaring the `coverage` block is MANDATORY (default false). */
  requireBlock?: boolean,
}

/**
 * Checks whether a filename is a vitest or vite config by basename.
 * @param filename File path whose basename is compared against the config names.
 * @returns `true` for `vitest.config.ts` and `vite.config.ts`.
 */
export const isVitestConfigFile = (filename: string): boolean => {
  const lastSlash = filename.lastIndexOf('/')
  const base = filename.slice(lastSlash + 1)

  return base === 'vitest.config.ts' || base === 'vite.config.ts'
}

/**
 * Collects contract findings from the value of the `test` property.
 * @param testValue Value assigned to `test`, expected to be an inline object
 *  expression.
 * @param options Resolved rule options controlling the required block and globs.
 * @returns List of findings, each carrying message id, node and report data.
 */
export const coverageFindings = (
  testValue: Rule.Node,
  options: VitestCoverage100Options,
): CoverageFinding[] => {
  const isInline = testValue.type === 'ObjectExpression'
  const coverage = isInline ? namedProps(testValue).find(({ name }) => name === 'coverage') : undefined
  const missingCoverage = isUndefined(coverage)
  if (missingCoverage) {
    /*
     * No inline block: with `requireBlock` the contract is mandatory (and an
     *  imported constant is not verifiable); without it the ratchet stays
     *  pending and the config passes.
     */
    const blocked = options.requireBlock ?? false

    return (
      blocked
        ? [{
          data: {},
          messageId: 'coverageBlockRequired',
          node: testValue,
        }]
        : []
    )
  }
  const coverageProps: PropPair[] = namedProps(coverage.value)

  return (
    [
      ...excludeFindings(coverageProps, options.allowExclude),
      ...includeFindings(
        coverageProps,
        coverage.value,
        options.includeRequired ?? [],
      ),
      ...thresholdFindings(coverageProps, coverage.value),
    ]
  )
}
