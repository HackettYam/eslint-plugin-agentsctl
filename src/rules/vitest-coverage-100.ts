/**
 * `vitest-coverage-100`: a vitest or vite config that declares coverage fixes the COMPLETE
 *  contract — a non-empty LITERAL `test.coverage.include` (it covers the globs required by
 *  `includeRequired`, anti-narrowing), `thresholds` with all four metrics at EXACTLY 100, and a
 *  literal `exclude` holding only `allowExclude` entries (hiding a layer turns coverage off
 *  even in the report, so the allowlist is public). With `requireBlock` (an app extra for
 *  layers already running at a consolidated 100) the `coverage` block is MANDATORY and a `test`
 *  imported from a constant stops being acceptable: without an inline block there is no
 *  verifiable contract. The thresholds never ratchet down. The block walk lives in
 *  `utils/tests/coverage-contract.ts`, and the finding runners in `utils/tests/coverage-check.ts`.
 * @file vitest-coverage-100.ts
 */

import type { Rule } from 'eslint'

import { reportCoverageContract } from '../utils/tests/coverage-check.js'
import { isVitestConfigFile } from '../utils/tests/coverage-contract.js'

export const vitestCoverage100: Rule.RuleModule = {
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')
    if (!isVitestConfigFile(filename)) return {}

    return {
      Property: (node) => reportCoverageContract(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Vitest/vite coverage config declares a literal include, 100-exact thresholds for all four metrics, and an allowlisted literal exclude.',
    },
    messages: {
      coverageBlockRequired: 'The config MUST declare the `test.coverage` block inline (include + thresholds): options imported from a constant are not verifiable (100% coverage contract).',
      excludeForbidden: 'The exclude "{{ pattern }}" turns coverage off silently: declared only in the `allowExclude` allowlist of the rule option (100% contract).',
      excludeLiteral: 'The `exclude` of `test.coverage` must be an inline literal array (no spread, no import): the exclusion contract is verifiable only inline.',
      includeLiteral: 'The `include` of `test.coverage` must be an inline literal array (no spread, no import): the covered layer is explicit and inspectable (100% contract).',
      includeRequired: 'The `test.coverage` block must declare a non-empty `include`: the app covered layer is explicit (100% contract).',
      includeScope: 'The declared `include` must keep the glob "{{ pattern }}": the covered layer never shrinks silently (100% contract).',
      metricNot100: 'The `{{ metric }}` threshold must be EXACTLY 100 — the coverage contract never ratchets down.',
      metricRequired: 'The `{{ metric }}` threshold is missing from `test.coverage.thresholds` — the contract requires all 4 metrics at 100.',
      thresholdsRequired: 'The `test.coverage` block must declare `thresholds` with the 4 contract metrics.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          allowExclude: { items: { type: 'string' }, type: 'array' },
          includeRequired: { items: { type: 'string' }, type: 'array' },
          requireBlock: { type: 'boolean' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
