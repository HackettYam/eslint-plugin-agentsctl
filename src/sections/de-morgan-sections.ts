/**
 * Adopts the De Morgan contract: `recommended` surface of `eslint-plugin-de-morgan` (2 rules),
 *  applied to every scope. It requires distributing the negation over conjunctions/disjunctions
 *  (`!(a && b)` → `!a || !b`) so the condition reads as affirmative states rather than a double
 *  negation. No conflict with the local plugin: `no-loose-conditionals` requires NAMING the
 *  extracted condition and `no-complex-conditionals` (code-complete) bounds the operator count.
 *  De Morgan describes the logical shape of that condition, not its name or size. All three
 *  push toward the same output: named predicates that compose.
 * @file de-morgan-sections.ts
 */

import type { Linter } from 'eslint'

export const deMorganRules: Linter.RulesRecord = {
  'de-morgan/no-negated-conjunction': 'error',
  'de-morgan/no-negated-disjunction': 'error',
}
