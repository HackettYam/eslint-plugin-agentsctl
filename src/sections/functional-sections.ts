/**
 * Curates the functional contract of `eslint-plugin-functional`. The `recommended` config is
 *  incompatible with the architecture (imperative CLI and backend with mutable stores, error
 *  classes, effects and React): `no-expression-statements`, `immutable-data`,
 *  `prefer-immutable-types`, `no-return-void`, `no-classes`... report thousands of findings
 *  that describe the paradigm, not defects. The only adopted rule is
 *  `prefer-property-signatures`: it normalizes function signatures in types (`{ run(): void }`
 *  → `{ run: () => void }`), the shape platform contracts already use (React props, bridges and
 *  ports). It is type-aware, so the Oxlint bridge filters it (`TYPE_AWARE_RULE_IDS`) and it
 *  runs only in the ESLint gate. No overlap with the local plugin: `agentsctl/*` rules describe
 *  composition, layers and copy, while this one describes the shape of a TS signature.
 * @file functional-sections.ts
 */

import type { Linter } from 'eslint'

export const functionalRules: Linter.RulesRecord = {
  'functional/prefer-property-signatures': 'error',
}
