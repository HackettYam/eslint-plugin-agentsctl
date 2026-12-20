/**
 * `vitest-speed-budget`: the SUITE declares its duration budget (the house TDD target: 300 ms
 *  of goal, 500 ms of hard ceiling). The vitest or vite config fixes `test.timeout` and
 *  `test.slowTestThreshold` INLINE with the EXACT budget value (500/300 by default), since an
 *  imported block stops being verifiable. In test files, every EXPLICIT per-case budget
 *  (numeric third arg, `{ timeout }` object or `vi.setConfig`) cannot pass the ceiling as a
 *  literal: sanctioned budgets live in `DurationMs` (the shared contract, and the loose magic
 *  literal is what breaks the gate). The contract family lives in `utils/tests/speed-*.ts`
 *  (options and scope in `speed-budget.ts`, primitives in `speed-values.ts`, frames in
 *  `speed-frames.ts`, config block in `speed-config.ts`, runners in `speed-check.ts`).
 * @file vitest-speed-budget.ts
 */

import type { Rule } from 'eslint'

import { isVitestConfigFile } from '../utils/tests/coverage-contract.js'
import { isSpeedScopedFile } from '../utils/tests/speed-budget.js'
import { reportBudgetBlock, reportFrameBudget } from '../utils/tests/speed-check.js'

/**
 * Gates of the config mode (inline `test` budget) and the test-frames
 *  mode.
 */
export const vitestSpeedBudget: Rule.RuleModule = {
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')
    if (!isSpeedScopedFile(filename)) return {}
    if (isVitestConfigFile(filename)) {
      return {
        Property: (node) => reportBudgetBlock(context, node),
      }
    }

    return {
      CallExpression: (node) => reportFrameBudget(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Vitest declares its speed budget inline (testTimeout + slowTestThreshold) and inline timeouts must stay under the hard ceiling.',
    },
    messages: {
      budgetBlockRequired: 'The config MUST declare the `test` block inline (testTimeout + slowTestThreshold): options imported from a constant are not verifiable (test speed contract).',
      budgetExceeded: 'Explicit test budget over the ceiling ({{ value }} ms > {{ budget }} ms): declare it with the `DurationMs` member (or trim the test case) — a bare magic literal never validates the speed contract.',
      slowTestThresholdBudget: '`test.slowTestThreshold` must be EXACTLY {{ budget }} — the speed TDD objective never ratchets down.',
      slowTestThresholdRequired: 'The config MUST declare `slowTestThreshold` inline (the speed TDD objective of the contract).',
      testTimeoutBudget: '`test.testTimeout` must be EXACTLY {{ budget }} — the hard speed ceiling never ratchets down.',
      testTimeoutRequired: 'The config MUST declare `test.testTimeout` inline (the hard speed ceiling of the contract).',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          maxInlineTimeout: { type: 'integer' },
          maxTimeout: { type: 'integer' },
          softTarget: { type: 'integer' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
