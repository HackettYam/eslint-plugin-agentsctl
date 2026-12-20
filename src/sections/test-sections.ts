/**
 * TEST contract section (house TDD): suite trims are forbidden (skip/only/todo, since a
 *  skipped case verifies nothing), sibling `__tests__/` placement is mandatory (or an
 *  authorized standalone directory), the `test.coverage` block must hit exactly 100 in vitest
 *  and vite configs, and the speed budget is INLINE (300 ms goal, 500 ms ceiling — the
 *  `vitest-speed-budget` guard). Family `*-sections.ts`, consumed by `platform-preset.ts`.
 * @file test-sections.ts
 */

import type { Linter } from 'eslint'

export const testContractRules: Linter.RulesRecord = {
  'agentsctl/no-skipped-tests': 'error',
  'agentsctl/test-colocation': 'error',
  'agentsctl/vitest-coverage-100': 'error',
  'agentsctl/vitest-speed-budget': 'error',
}
