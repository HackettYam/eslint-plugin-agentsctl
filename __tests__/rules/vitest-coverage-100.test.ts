/**
 * Exercise `vitest-coverage-100`: a complete coverage block with exactly 100 on every metric
 *  passes, while a metric below 100 (number or string), a missing metric, absent thresholds, an
 *  empty include,
 *  a non-literal include/exclude (spread or imported), undeclared include globs and an exclude
 *  outside the allowlist report; `requireBlock` without the block (including an imported `test`)
 *  reports,
 *  and the gate limits the rule to `vitest.config.ts` / `vite.config.ts`.
 */

import { RuleTester } from 'eslint'

import { vitestCoverage100 } from '../../src/rules/vitest-coverage-100.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

const fullCoverage = (
  'export default { test: { coverage: { include: [\'src/**\'], '
  + 'thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 } } } }\n'
)

ruleTester.run('vitest-coverage-100', vitestCoverage100, {
  invalid: [
    {
      code: "export default { test: { coverage: { include: ['src/**'], thresholds: { branches: 90, functions: 100, lines: 100, statements: 100 } } } }\n",
      errors: [{ messageId: 'metricNot100' }],
      filename: '/repo/service/vitest.config.ts',
    },
    {
      code: "export default { test: { coverage: { include: ['src/**'], thresholds: { branches: '100', functions: 100, lines: 100, statements: 100 } } } }\n",
      errors: [{ messageId: 'metricNot100' }],
      filename: '/repo/service/vitest.config.ts',
    },
    {
      code: "export default { test: { coverage: { include: ['src/**'], thresholds: { branches: 100, functions: 100, statements: 100 } } } }\n",
      errors: [{ messageId: 'metricRequired' }],
      filename: '/repo/store/vitest.config.ts',
    },
    {
      code: 'export default { test: { coverage: { include: [\'src/**\'] } } }\n',
      errors: [{ messageId: 'thresholdsRequired' }],
      filename: '/repo/service/vitest.config.ts',
    },
    {
      code: 'export default { test: { coverage: { include: [], thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 } } } }\n',
      errors: [{ messageId: 'includeRequired' }],
      filename: '/repo/service/vitest.config.ts',
    },
    {
      code: 'export default { test: { coverage: OPTIONS } }\n',
      errors: [
        { messageId: 'includeRequired' },
        { messageId: 'thresholdsRequired' },
      ],
      filename: '/repo/service/vitest.config.ts',
    },
    {
      code: 'export default { test: { coverage: { [writable]: {} } } }\n',
      errors: [
        { messageId: 'includeRequired' },
        { messageId: 'thresholdsRequired' },
      ],
      filename: '/repo/service/vitest.config.ts',
    },
    {
      code: 'export default { test: { coverage: { include: [...BASE], thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 } } } }\n',
      errors: [{ messageId: 'includeLiteral' }],
      filename: '/repo/service/vitest.config.ts',
    },
    {
      code: 'export default { test: { coverage: { include: BASE, thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 } } } }\n',
      errors: [{ messageId: 'includeLiteral' }],
      filename: '/repo/service/vitest.config.ts',
    },
    {
      code: "export default { test: { coverage: { include: ['src/**/a/**'], thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 } } } }\n",
      errors: [{ messageId: 'includeScope' }],
      filename: '/repo/service/vitest.config.ts',
      options: [{ includeRequired: ['src/domain/**'] }],
    },
    {
      code: 'export default { test: { coverage: { exclude: [...BASE], include: [\'src/**\'], thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 } } } }\n',
      errors: [{ messageId: 'excludeLiteral' }],
      filename: '/repo/service/vitest.config.ts',
      options: [{ allowExclude: [] }],
    },
    {
      code: 'export default { test: { coverage: { exclude: [1], include: [\'src/**\'], thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 } } } }\n',
      errors: [{ messageId: 'excludeLiteral' }],
      filename: '/repo/service/vitest.config.ts',
      options: [{ allowExclude: [] }],
    },
    {
      code: "export default { test: { coverage: { exclude: ['**/hidden/**'], include: ['src/**'], thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 } } } }\n",
      errors: [{ messageId: 'excludeForbidden' }],
      filename: '/repo/service/vitest.config.ts',
      options: [{ allowExclude: ['**/public/**'] }],
    },
    {
      code: 'export default { test: { environment: \'node\' } }\n',
      errors: [{ messageId: 'coverageBlockRequired' }],
      filename: '/repo/store/vitest.config.ts',
      options: [{ requireBlock: true }],
    },
    {
      code: 'export default { test: TEST_OPTIONS, server: MASKED }\n',
      errors: [{ messageId: 'coverageBlockRequired' }],
      filename: '/repo/web/vite.config.ts',
      options: [{ requireBlock: true }],
    },
  ],
  valid: [
    { code: fullCoverage, filename: '/repo/service/vitest.config.ts' },
    {
      code: fullCoverage,
      filename: '/repo/store/vitest.config.ts',
      options: [{
        allowExclude: [],
        includeRequired: ['src/**'],
        requireBlock: true,
      }],
    },
    {
      code: "export default { test: { coverage: { exclude: ['**/gen.ts'], include: ['src/**'], thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 } } } }\n",
      filename: '/repo/vite.config.ts',
      options: [{ allowExclude: ['**/gen.ts'] }],
    },
    { code: 'export default { test: TEST_OPTIONS }\n', filename: '/repo/web/vite.config.ts' },
    { code: 'export default { test: { environment: \'node\' } }\n', filename: '/repo/web/vite.config.ts' },
    { code: 'const a = { test: {} }\n', filename: '/repo/src/rules/a.ts' },
  ],
})
