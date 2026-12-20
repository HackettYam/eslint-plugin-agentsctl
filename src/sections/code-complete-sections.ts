/**
 * Declare the curated code-complete readability surface: only `no-complex-conditionals` is
 *  enabled from `eslint-plugin-code-complete`. The plugin ships no `recommended` config; its
 *  full catalogue duplicates the preset (core size/depth/params caps,
 *  `@typescript-eslint/no-magic-numbers`, local-plugin naming) or is heuristic on real code
 *  (late usage, cohesion, fan-out, feature envy, boolean params). The one dimension the preset
 *  does not cover is `no-complex-conditionals`: it caps logical operators in a single test
 *  (if/while/for/ternary) and forces named conditions. `maxOperators: 2` marks a three-term
 *  compound condition as no longer readable at a glance; the natural refactor — naming each
 *  term — is exactly what `agentsctl/no-loose-conditionals` demands, so both rules converge
 *  without overlapping: the local rule names, this one bounds.
 * @file code-complete-sections.ts
 */

import type { Linter } from 'eslint'

export const codeCompleteRules: Linter.RulesRecord = {
  'code-complete/no-complex-conditionals': [
    'error',
    { maxOperators: 2 },
  ],
}
