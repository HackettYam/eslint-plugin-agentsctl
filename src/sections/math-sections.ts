/**
 * Adopts a CURATED math surface: the correctness rules of `eslint-plugin-math` plus the
 *  footgun-idiom checks — static `Infinity`/`NaN` calculations and the `Number.is*` family
 *  that avoids the coercing globals, plus `prefer-math-trunc` (the bitwise-truncation trap on
 *  values beyond 32 bits). The pure style idioms of the `recommended` surface
 *  (`prefer-math-pi`, `prefer-math-e`, the log/sqrt/hypot family, the numeric constant
 *  aliases) stay OUT: the measured pass found zero findings across the corpus while costing
 *  ~230 ms, the worst cost/benefit ratio of the stack. The plugin only reports on `Math`/
 *  `Number` and competes with no local rule: `agentsctl/no-raw-predicates` describes domain
 *  predicates (values), not the math API. The surface declares no options or warnings: the
 *  contract is `error`.
 * @file math-sections.ts
 */

import type { Linter } from 'eslint'

export const mathRules: Linter.RulesRecord = {
  'math/no-static-infinity-calculations': 'error',
  'math/no-static-nan-calculations': 'error',
  'math/prefer-math-trunc': 'error',
  'math/prefer-number-is-finite': 'error',
  'math/prefer-number-is-integer': 'error',
  'math/prefer-number-is-nan': 'error',
  'math/prefer-number-is-safe-integer': 'error',
}
