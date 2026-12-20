/**
 * Vitest config of the plugin package: the dogfood suite of the test-contract family at a real
 *  100 — the four rules of the test contract plus the shared glob util and the contract utils
 *  — with the inline speed contract. The suite runs in-process (`isolate: false`, hermetic
 *  RuleTester cases) at a capped pool, so the gate never saturates the machine.
 * @file vitest.config.ts
 */

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      /*
       * Dogfood 100 ONLY the test-contract family: suites for each rule/guard
       *  of the contract + the util modules of the contract itself + the
       *  shared glob they consume. The rest of the plugin's rules/utils runs
       *  per-family suites outside this include by design (each contract,
       *  its own scope).
       */
      exclude: ['**/__tests__/**'],
      include: [
        'src/rules/no-skipped-tests.ts',
        'src/rules/test-colocation.ts',
        'src/rules/vitest-coverage-100.ts',
        'src/rules/vitest-speed-budget.ts',
        'src/utils/glob-to-regexp.ts',
        'src/utils/tests/**/*.ts',
      ],
      provider: 'v8',
      reportsDirectory: 'node_modules/.coverage',
      thresholds: {
        branches: 100,
        functions: 100,
        lines: 100,
        statements: 100,
      },
    },
    globals: true,
    include: ['__tests__/**/*.test.ts'],
    isolate: false,
    maxWorkers: 2,
    slowTestThreshold: 300,
    testTimeout: 500,
  },
})
