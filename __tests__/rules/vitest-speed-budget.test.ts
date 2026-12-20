/**
 * Exercise `vitest-speed-budget`: a config with inline `test.timeout` equal to `maxTimeout` and
 *  `slowTestThreshold` equal to `softTarget` passes, while a missing key, a different source budget
 *  literal
 *  and an imported block report. In test files an explicit budget (third argument, `{ timeout }`
 *  object, `vi.setConfig`) holding a literal above the ceiling reports, while the `DurationMs`
 *  identifiers
 *  and domain fields such as `timeoutMs` stay clean; the gate limits the rule to vitest/vite
 *  configs and test files.
 */

import { RuleTester } from 'eslint'

import { vitestSpeedBudget } from '../../src/rules/vitest-speed-budget.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

const CLI_CONFIG = '/repo/service/vitest.config.ts'
const FRONT_CONFIG = '/repo/web/vite.config.ts'
const BACKEND_TEST = '/repo/store/src/modules/harness/application/__tests__/harness-service.test.ts'

const SPEED_CONFIG = (
  'export default { test: { coverage: {}, slowTestThreshold: 300, testTimeout: 500 } }\n'
)

ruleTester.run('vitest-speed-budget', vitestSpeedBudget, {
  invalid: [
    {
      code: 'export default { test: { coverage: {} } }\n',
      errors: [
        { data: {}, messageId: 'testTimeoutRequired' },
        { data: {}, messageId: 'slowTestThresholdRequired' },
      ],
      filename: CLI_CONFIG,
    },
    {
      code: 'export default { test: { slowTestThreshold: 300 } }\n',
      errors: [
        { data: {}, messageId: 'testTimeoutRequired' },
      ],
      filename: CLI_CONFIG,
    },
    {
      code: 'export default { test: { testTimeout: 500 } }\n',
      errors: [
        { data: {}, messageId: 'slowTestThresholdRequired' },
      ],
      filename: CLI_CONFIG,
    },
    {
      code: 'export default { test: { slowTestThreshold: 300, testTimeout: 600 } }\n',
      errors: [
        { data: { budget: '500' }, messageId: 'testTimeoutBudget' },
      ],
      filename: CLI_CONFIG,
    },
    {
      code: 'export default { test: { slowTestThreshold: 400, testTimeout: 500 } }\n',
      errors: [
        { data: { budget: '300' }, messageId: 'slowTestThresholdBudget' },
      ],
      filename: CLI_CONFIG,
    },
    {
      code: "export default { test: { slowTestThreshold: 'fast', testTimeout: 500 } }\n",
      errors: [
        { data: { budget: '300' }, messageId: 'slowTestThresholdBudget' },
      ],
      filename: CLI_CONFIG,
    },
    {
      code: 'export default { test: OPTIONS }\n',
      errors: [{ data: {}, messageId: 'budgetBlockRequired' }],
      filename: FRONT_CONFIG,
    },
    {
      code: 'export default { test: { slowTestThreshold: 300, testTimeout: 500 } }\n',
      errors: [{ data: { budget: '300' }, messageId: 'testTimeoutBudget' }],
      filename: FRONT_CONFIG,
      options: [{ maxTimeout: 300 }],
    },
    {
      code: 'export default { test: { slowTestThreshold: 500, testTimeout: 300 } }\n',
      errors: [
        { data: { budget: '250' }, messageId: 'slowTestThresholdBudget' },
        { data: { budget: '600' }, messageId: 'testTimeoutBudget' },
      ],
      filename: CLI_CONFIG,
      options: [{
        maxInlineTimeout: 800,
        maxTimeout: 600,
        softTarget: 250,
      }],
    },
    {
      code: "it('over', fn, 1500)\n",
      errors: [
        { data: { budget: '1000', value: '1500' }, messageId: 'budgetExceeded' },
      ],
      filename: BACKEND_TEST,
      options: [{ maxInlineTimeout: 1000 }],
    },
    {
      code: 'vi.setConfig({ testTimeout: 700, hookTimeout: 600 })\n',
      errors: [
        { data: { budget: '500', value: '700' }, messageId: 'budgetExceeded' },
        { data: { budget: '500', value: '600' }, messageId: 'budgetExceeded' },
      ],
      filename: BACKEND_TEST,
    },
    {
      code: "it('a', fn, 8000)\n",
      errors: [
        { data: { budget: '500', value: '8000' }, messageId: 'budgetExceeded' },
      ],
      filename: BACKEND_TEST,
    },
    {
      code: "test('b', fn, { timeout: 900 })\n",
      errors: [
        { data: { budget: '500', value: '900' }, messageId: 'budgetExceeded' },
      ],
      filename: BACKEND_TEST,
    },
    {
      code: "test('c', { timeout: 1000 }, fn)\n",
      errors: [
        { data: { budget: '500', value: '1000' }, messageId: 'budgetExceeded' },
      ],
      filename: BACKEND_TEST,
    },
    {
      code: 'vi.setConfig({ testTimeout: 20000 })\n',
      errors: [
        { data: { budget: '500', value: '20000' }, messageId: 'budgetExceeded' },
      ],
      filename: BACKEND_TEST,
    },
    {
      code: 'vi.setConfig({ hookTimeout: 700 })\n',
      errors: [
        { data: { budget: '500', value: '700' }, messageId: 'budgetExceeded' },
      ],
      filename: BACKEND_TEST,
    },
    {
      code: "test.each(rows)('d', fn, 6000)\n",
      errors: [
        { data: { budget: '500', value: '6000' }, messageId: 'budgetExceeded' },
      ],
      filename: BACKEND_TEST,
    },
    {
      code: "bench('e', fn, 600)\n",
      errors: [
        { data: { budget: '500', value: '600' }, messageId: 'budgetExceeded' },
      ],
      filename: BACKEND_TEST,
    },
  ],
  valid: [
    { code: SPEED_CONFIG, filename: CLI_CONFIG },
    {
      code: 'export default { test: { slowTestThreshold: 250, testTimeout: 600 } }\n',
      filename: FRONT_CONFIG,
      options: [{
        maxInlineTimeout: 800,
        maxTimeout: 600,
        softTarget: 250,
      }],
    },
    {
      code: 'export default { test: { slowTestThreshold: 400, testTimeout: 1000 } }\n',
      filename: FRONT_CONFIG,
      options: [{ maxTimeout: 1000, softTarget: 400 }],
    },

    /* Outside the gate: the filename is neither a config nor a test file. */
    { code: 'export default { test: {} }\n', filename: '/repo/src/domain/rules.ts' },

    /* Config file: property other than `test` (the contract's coverage block). */
    { code: 'export default { coverage: {} }\n', filename: CLI_CONFIG },

    /* Sanctioned budget: a member of the shared `DurationMs` enum. */
    {
      code: 'it(\'x\', fn, { timeout: DurationMs.FiveSeconds })\n',
      filename: BACKEND_TEST,
    },
    {
      code: 'vi.setConfig({ testTimeout: DurationMs.FiveSeconds, hookTimeout: BUSY.ms })\n',
      filename: BACKEND_TEST,
    },

    /* Literal at and below the ceiling (`500`/`300`): a valid budget. */
    { code: "it('y', fn, 500)\n", filename: BACKEND_TEST },
    { code: "it('z', fn, 300)\n", filename: BACKEND_TEST },

    /* Frame without an explicit budget: falls back to the config default. */
    { code: "it('plain', fn)\n", filename: BACKEND_TEST },

    /* Literal BEFORE the signature (index 0/1): not a per-frame timeout. */
    { code: 'test(400, fn)\n', filename: BACKEND_TEST },

    /* Non-literal in the timeout slot (third arg is not numeric): ignored. */
    { code: "it('arrow', fn, (ms) => ms < 300)\n", filename: BACKEND_TEST },

    /* Non-keyed property of the options object (spread): not a budget. */
    { code: "it('spread', { ...BASE }, fn)\n", filename: BACKEND_TEST },

    /* Computed property of the options object: not a budget. */
    { code: "it('computed', { [KEY]: 600 }, fn)\n", filename: BACKEND_TEST },

    /* Literal below `maxInlineTimeout` set as a scope option. */
    {
      code: "it('within', fn, 800)\n",
      filename: BACKEND_TEST,
      options: [{ maxInlineTimeout: 1000 }],
    },

    /* Foreign callee (`launch(...)`): not a test frame. */
    { code: "launch('x', fn, 8000)\n", filename: BACKEND_TEST },

    /* Domain field (`timeoutMs`) is NOT a declarative test budget. */
    {
      code: "it('biz', () => { expect(SETTINGS).toEqual({ timeoutMs: 30_000 }) })\n",
      filename: BACKEND_TEST,
    },

    /* CLI standalone suite: the speed contract covers `tests/**` too. */
    {
      code: "it('cli e2e', fn, 400)\n",
      filename: '/repo/service/tests/integration/flows.test.ts',
    },

    /* Callee with no identifiable base (extracted call): outside the gate. */
    { code: "handlers.shift()('x', fn, 6000)\n", filename: BACKEND_TEST },

    /* `vi.setConfig` without a declarative timeouts block. */
    { code: 'vi.setConfig()\n', filename: BACKEND_TEST },
    { code: 'vi.setConfig(fn)\n', filename: BACKEND_TEST },

    /* Options object without a declarative timeout key. */
    { code: "test('t2', { tags: 'a' }, fn)\n", filename: BACKEND_TEST },
  ],
})
